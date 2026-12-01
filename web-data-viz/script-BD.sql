CREATE DATABASE IF NOT EXISTS parkVision;
USE parkVision;

-- 1. Tabela endereco
CREATE TABLE endereco (
    id_endereco INT PRIMARY KEY AUTO_INCREMENT,
    logradouro VARCHAR(100),
    bairro VARCHAR(100),
    CEP CHAR(9),
    numero VARCHAR(20),
    cidade VARCHAR(100)
);

-- 2. Tabela Empresa
CREATE TABLE empresa (
    id_empresa INT PRIMARY KEY AUTO_INCREMENT,
    nome_fantasia VARCHAR(100),
    cnpj CHAR(14),
    dt_cadastro DATE,
    codigo_validacao CHAR(5),
    razao_social VARCHAR(100)
);

-- 3. Tabela cargo
CREATE TABLE cargo (
    id_cargo INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(45)
);

-- 4. Tabela Usuario
CREATE TABLE usuario (
    id_funcionario_usuario INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100),
    cpf CHAR(11),
    email VARCHAR(100),
    usuario VARCHAR(100),
    senha VARCHAR(255),
    fk_empresa INT,
    fk_cargo INT,
    CONSTRAINT fk_usuario_empresa FOREIGN KEY (fk_empresa) REFERENCES empresa(id_empresa),
    CONSTRAINT fk_usuario_cargo FOREIGN KEY (fk_cargo) REFERENCES cargo(id_cargo)
);

-- 5. Tabela Estacionamento
CREATE TABLE estacionamento (
    id_estacionamento INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100),
    status_estacionamento VARCHAR(45),
    dt_cadastro DATE,
    tarifa DECIMAL(5,2),
    fk_endereco INT,
    fk_empresa INT,
    CONSTRAINT fk_estacionamento_endereco FOREIGN KEY (fk_endereco) REFERENCES endereco(id_endereco),
    CONSTRAINT fk_estacionamento_empresa FOREIGN KEY (fk_empresa) REFERENCES empresa(id_empresa)
);

-- 6. Tabela Vaga
CREATE TABLE vaga (
    id_vaga INT PRIMARY KEY AUTO_INCREMENT,
    bloco VARCHAR(5),
    numero INT,
    fk_estacionamento INT,
    CONSTRAINT fk_vaga_estacionamento FOREIGN KEY (fk_estacionamento) REFERENCES estacionamento(id_estacionamento)
);

-- 7. Tabela Sensor_medida
CREATE TABLE sensor_medida (
    id_sensor_medida INT PRIMARY KEY AUTO_INCREMENT,
    leitura_sensor TINYINT,
    dt_hora_leitura DATETIME,
    fk_vaga INT,
    CONSTRAINT fk_sensor_vaga FOREIGN KEY (fk_vaga) REFERENCES vaga(id_vaga)
);

-- 8. Tabela Alerta
CREATE TABLE alerta (
    id_alerta INT PRIMARY KEY AUTO_INCREMENT,
    dt_alerta DATETIME,
    descricao VARCHAR(150),
    fk_sensor_medida INT,
    CONSTRAINT fk_alerta_sensor FOREIGN KEY (fk_sensor_medida) REFERENCES sensor_medida(id_sensor_medida)
);

-- 9. Tabela Leads
CREATE TABLE leads (
id_lead INT PRIMARY KEY AUTO_INCREMENT,
dt_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
email VARCHAR(255) NOT NULL
);


INSERT INTO endereco (logradouro, bairro, CEP, numero, cidade)
VALUES ('Rua Teste', 'Centro', '01000000', '100', 'São Paulo');

INSERT INTO empresa (nome_fantasia, cnpj, dt_cadastro, codigo_validacao, razao_social)
VALUES ('Empresa Teste', '12345678000199', CURDATE(), 'ABC12', 'Empresa Teste LTDA');

INSERT INTO cargo (nome)
VALUES ('Gerente'), ('Supervisor');

INSERT INTO usuario (nome, cpf, email, usuario, senha, fk_empresa, fk_cargo)
VALUES ('Guilherme', '12121212111', 'guilherme@email.com', 'guilherme.adm', '123456', 1, 1);

INSERT INTO estacionamento (nome, status_estacionamento, dt_cadastro, tarifa, fk_endereco, fk_empresa)
VALUES ('Teste', 'ativo', CURDATE(), 10.00, 1, 1);

INSERT INTO vaga (bloco, numero, fk_estacionamento)
VALUES ('A', 1, 1), ('A', 2, 1);

INSERT INTO sensor_medida (leitura_sensor, dt_hora_leitura, fk_vaga)
VALUES (1, NOW(), 1), (0, NOW(), 2);

INSERT INTO cargo (id_cargo, nome) VALUES 
(3, 'Analista');

-- SELECT DE TESTE
SELECT v.id_vaga, v.bloco, v.numero,
       sm.leitura_sensor, sm.dt_hora_leitura
FROM vaga v
JOIN sensor_medida sm ON sm.fk_vaga = v.id_vaga
WHERE v.fk_estacionamento = 1
  AND sm.id_sensor_medida = (
    SELECT MAX(id_sensor_medida)
    FROM sensor_medida
    WHERE fk_vaga = v.id_vaga
  )
ORDER BY v.bloco, v.numero;

SELECT * FROM usuario;
select * from empresa;

-- view KPIs -- 


-- Tempo médio de permanência (minutos)
CREATE VIEW vw_tempo_medio_permanencia AS
SELECT
 AVG(TIMESTAMPDIFF(MINUTE, e.dt_hora_leitura,
(SELECT MIN(s.dt_hora_leitura) 
FROM sensor_medida s
WHERE s.fk_vaga = e.fk_vaga AND s.leitura_sensor = 0
AND s.dt_hora_leitura > e.dt_hora_leitura))) AS tempo_medio_min
FROM sensor_medida e
WHERE e.leitura_sensor = 1;

-- 2. Ociosidade média (%)
CREATE VIEW vw_ociosidade_media AS
SELECT 
ROUND(100 * AVG(leitura_sensor = 0), 1) AS ociosidade_media_pct
FROM sensor_medida;

-- 3. Horários de maior ociosidade
CREATE VIEW vw_horarios_maior_ociosidade AS
SELECT
HOUR(dt_hora_leitura) AS hora,
ROUND(100 * AVG(leitura_sensor = 0), 1) AS ociosidade_pct
FROM sensor_medida
GROUP BY HOUR(dt_hora_leitura)
ORDER BY ociosidade_pct DESC;

-- 4. Ocupação atual do estacionamento
CREATE VIEW vw_ocupacao_atual_estacionamento AS
SELECT 
SUM(sm.leitura_sensor) AS ocupadas, 
COUNT(*) AS total_vagas,
ROUND(100 * AVG(sm.leitura_sensor), 1) AS ocupacao_pct
FROM sensor_medida sm
WHERE sm.id_sensor_medida = (SELECT MAX(id_sensor_medida)
FROM sensor_medida WHERE fk_vaga = sm.fk_vaga);

-- 5. Faturamento de outubro
CREATE VIEW vw_faturamento_outubro AS
SELECT 
SUM(CEIL(TIMESTAMPDIFF(MINUTE, e.dt_hora_leitura,
(SELECT MIN(s.dt_hora_leitura) 
FROM sensor_medida s
WHERE s.fk_vaga = e.fk_vaga AND s.leitura_sensor = 0
AND s.dt_hora_leitura > e.dt_hora_leitura)) / 60) * est.tarifa) AS faturamento_outubro
FROM sensor_medida e
JOIN vaga v ON v.id_vaga = e.fk_vaga
JOIN estacionamento est ON est.id_estacionamento = v.fk_estacionamento
WHERE e.leitura_sensor = 1
AND e.dt_hora_leitura >= '2026-10-01' AND e.dt_hora_leitura < '2026-11-01';

-- 6. Alertas
CREATE VIEW vw_alertas AS
SELECT
dt_alerta, descricao
FROM alerta
ORDER BY dt_alerta DESC;

UPDATE estacionamento SET status_estacionamento = 'inativo'
WHERE id_estacionamento = 1;

-- 1. Mais 2 vagas no estacionamento 1 (você já tem 2, então ficam 4)
INSERT INTO vaga (bloco, numero, fk_estacionamento) VALUES 
('A', 3, 1), ('A', 4, 1);

-- 2. Confira os ids das vagas do estacionamento 1
SELECT id_vaga FROM vaga WHERE fk_estacionamento = 1;


-- 3. Leituras de hoje, de 2 em 2 horas, 4 vagas em cada horário
INSERT INTO sensor_medida (leitura_sensor, dt_hora_leitura, fk_vaga) VALUES
-- 06h: 3 ocupadas (25% ociosas)
(1, '2026-11-30 06:00:00', 1), (1, '2026-11-30 06:00:00', 2), (1, '2026-11-30 06:00:00', 3), (0, '2026-11-30 06:00:00', 4),
-- 08h: 3 ocupadas (25%)
(1, '2026-11-30 08:00:00', 1), (1, '2026-11-30 08:00:00', 2), (1, '2026-11-30 08:00:00', 3), (0, '2026-11-30 08:00:00', 4),
-- 10h: 2 ocupadas (50%)
(1, '2026-11-30 10:00:00', 1), (1, '2026-11-30 10:00:00', 2), (0, '2026-11-30 10:00:00', 3), (0, '2026-11-30 10:00:00', 4),
-- 12h: 2 ocupadas (50%)
(1, '2026-11-30 12:00:00', 1), (0, '2026-11-30 12:00:00', 2), (1, '2026-11-30 12:00:00', 3), (0, '2026-11-30 12:00:00', 4),
-- 14h: 1 ocupada (75%)
(1, '2026-11-30 14:00:00', 1), (0, '2026-11-30 14:00:00', 2), (0, '2026-11-30 14:00:00', 3), (0, '2026-11-30 14:00:00', 4),
-- 16h: 0 ocupadas (100%)
(0, '2026-11-30 16:00:00', 1), (0, '2026-11-30 16:00:00', 2), (0, '2026-11-30 16:00:00', 3), (0, '2026-11-30 16:00:00', 4),
-- 18h: 1 ocupada (75%)
(0, '2026-11-30 18:00:00', 1), (1, '2026-11-30 18:00:00', 2), (0, '2026-11-30 18:00:00', 3), (0, '2026-11-30 18:00:00', 4),
-- 20h: 2 ocupadas (50%)
(1, '2026-11-30 20:00:00', 1), (0, '2026-11-30 20:00:00', 2), (1, '2026-11-30 20:00:00', 3), (0, '2026-11-30 20:00:00', 4),
-- 22h: 3 ocupadas (25%)
(1, '2026-11-30 22:00:00', 1), (1, '2026-11-30 22:00:00', 2), (1, '2026-11-30 22:00:00', 3), (0, '2026-11-30 22:00:00', 4);

 INSERT INTO sensor_medida (leitura_sensor, dt_hora_leitura, fk_vaga) VALUES
-- Semana de 03/11 a 09/11
(1,'2026-11-03 12:00:00',1),(1,'2026-11-03 12:00:00',2),(1,'2026-11-03 12:00:00',3),(0,'2026-11-03 12:00:00',4),
(1,'2026-11-04 12:00:00',1),(1,'2026-11-04 12:00:00',2),(1,'2026-11-04 12:00:00',3),(0,'2026-11-04 12:00:00',4),
(1,'2026-11-05 12:00:00',1),(1,'2026-11-05 12:00:00',2),(0,'2026-11-05 12:00:00',3),(0,'2026-11-05 12:00:00',4),
(1,'2026-11-06 12:00:00',1),(1,'2026-11-06 12:00:00',2),(0,'2026-11-06 12:00:00',3),(0,'2026-11-06 12:00:00',4),
(1,'2026-11-07 12:00:00',1),(0,'2026-11-07 12:00:00',2),(0,'2026-11-07 12:00:00',3),(0,'2026-11-07 12:00:00',4),
(0,'2026-11-08 12:00:00',1),(0,'2026-11-08 12:00:00',2),(0,'2026-11-08 12:00:00',3),(0,'2026-11-08 12:00:00',4),
(1,'2026-11-09 12:00:00',1),(1,'2026-11-09 12:00:00',2),(1,'2026-11-09 12:00:00',3),(0,'2026-11-09 12:00:00',4),
-- Semana de 10/11 a 16/11
(1,'2026-11-10 12:00:00',1),(1,'2026-11-10 12:00:00',2),(0,'2026-11-10 12:00:00',3),(0,'2026-11-10 12:00:00',4),
(1,'2026-11-11 12:00:00',1),(1,'2026-11-11 12:00:00',2),(1,'2026-11-11 12:00:00',3),(0,'2026-11-11 12:00:00',4),
(1,'2026-11-12 12:00:00',1),(1,'2026-11-12 12:00:00',2),(0,'2026-11-12 12:00:00',3),(0,'2026-11-12 12:00:00',4),
(1,'2026-11-13 12:00:00',1),(1,'2026-11-13 12:00:00',2),(0,'2026-11-13 12:00:00',3),(0,'2026-11-13 12:00:00',4),
(1,'2026-11-14 12:00:00',1),(0,'2026-11-14 12:00:00',2),(0,'2026-11-14 12:00:00',3),(0,'2026-11-14 12:00:00',4),
(1,'2026-11-15 12:00:00',1),(0,'2026-11-15 12:00:00',2),(0,'2026-11-15 12:00:00',3),(0,'2026-11-15 12:00:00',4),
(1,'2026-11-16 12:00:00',1),(1,'2026-11-16 12:00:00',2),(0,'2026-11-16 12:00:00',3),(0,'2026-11-16 12:00:00',4),
-- Semana de 17/11 a 23/11
(1,'2026-11-17 12:00:00',1),(1,'2026-11-17 12:00:00',2),(0,'2026-11-17 12:00:00',3),(0,'2026-11-17 12:00:00',4),
(1,'2026-11-18 12:00:00',1),(1,'2026-11-18 12:00:00',2),(0,'2026-11-18 12:00:00',3),(0,'2026-11-18 12:00:00',4),
(1,'2026-11-19 12:00:00',1),(0,'2026-11-19 12:00:00',2),(0,'2026-11-19 12:00:00',3),(0,'2026-11-19 12:00:00',4),
(1,'2026-11-20 12:00:00',1),(1,'2026-11-20 12:00:00',2),(0,'2026-11-20 12:00:00',3),(0,'2026-11-20 12:00:00',4),
(1,'2026-11-21 12:00:00',1),(0,'2026-11-21 12:00:00',2),(0,'2026-11-21 12:00:00',3),(0,'2026-11-21 12:00:00',4),
(0,'2026-11-22 12:00:00',1),(0,'2026-11-22 12:00:00',2),(0,'2026-11-22 12:00:00',3),(0,'2026-11-22 12:00:00',4),
(1,'2026-11-23 12:00:00',1),(1,'2026-11-23 12:00:00',2),(0,'2026-11-23 12:00:00',3),(0,'2026-11-23 12:00:00',4),
-- Semana atual: 24/11 a 29/11 (o dia 30/11 você já tem)
(1,'2026-11-24 12:00:00',1),(1,'2026-11-24 12:00:00',2),(0,'2026-11-24 12:00:00',3),(0,'2026-11-24 12:00:00',4),
(1,'2026-11-25 12:00:00',1),(1,'2026-11-25 12:00:00',2),(0,'2026-11-25 12:00:00',3),(0,'2026-11-25 12:00:00',4),
(1,'2026-11-26 12:00:00',1),(0,'2026-11-26 12:00:00',2),(0,'2026-11-26 12:00:00',3),(0,'2026-11-26 12:00:00',4),
(1,'2026-11-27 12:00:00',1),(0,'2026-11-27 12:00:00',2),(0,'2026-11-27 12:00:00',3),(0,'2026-11-27 12:00:00',4),
(0,'2026-11-28 12:00:00',1),(0,'2026-11-28 12:00:00',2),(0,'2026-11-28 12:00:00',3),(0,'2026-11-28 12:00:00',4),
(0,'2026-11-29 12:00:00',1),(0,'2026-11-29 12:00:00',2),(0,'2026-11-29 12:00:00',3),(0,'2026-11-29 12:00:00',4);
