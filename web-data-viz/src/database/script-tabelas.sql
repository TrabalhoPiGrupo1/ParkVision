CREATE DATABASE parkVision;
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
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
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
    meta_faturamento DECIMAL (10,2) DEFAULT 0,
    percentual_meta DECIMAL(10,2) DEFAULT 0,
    CONSTRAINT chkMeta CHECK(percentual_meta >= 0 AND percentual_meta <= 100),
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

-- Inserir Cargos
INSERT INTO cargo (id_cargo, nome) VALUES 
(1, 'Gerente'),
(2, 'Supervisor'),
(3, 'Analista');

INSERT INTO estacionamento (
    id_estacionamento,
    nome,
    status_estacionamento,
    dt_cadastro,
    tarifa,
    fk_endereco,
    fk_empresa,
    meta_faturamento,
    percentual_meta
)
VALUES (
    2,
    'ParkVision - Unidade Centro',
    'ativo',
    '2026-11-01',
    12.00,
    2,
    2,
    5000.00,
    70.00
);

-- Cadastro de 12 vagas
INSERT INTO vaga (bloco, numero, fk_estacionamento)
VALUES
('A', 1, 1),
('A', 2, 1),
('A', 3, 1),
('A', 4, 1),
('A', 5, 1),
('A', 6, 1),
('B', 1, 1),
('B', 2, 1),
('B', 3, 1),
('B', 4, 1),
('B', 5, 1),
('B', 6, 1);

INSERT INTO sensor_medida (
    leitura_sensor,
    dt_hora_leitura,
    fk_vaga
)
WITH RECURSIVE

-- Últimos 15 dias, incluindo hoje
datas AS (
    SELECT CURDATE() - INTERVAL 14 DAY AS dia

    UNION ALL

    SELECT dia + INTERVAL 1 DAY
    FROM datas
    WHERE dia < CURDATE()
),

-- Horários de funcionamento
horarios AS (
    SELECT 7 AS hora

    UNION ALL

    SELECT hora + 1
    FROM horarios
    WHERE hora < 22
),

-- Combina cada vaga com cada dia e horário
simulacao AS (
    SELECT
        v.id_vaga,
        v.numero,
        d.dia,
        h.hora,

        -- Horário de entrada diferente para cada vaga e dia
        7 + MOD(
            v.numero + DAYOFYEAR(d.dia),
            4
        ) AS hora_entrada,

        -- Horário de saída diferente para cada vaga e dia
        11 + MOD(
            v.numero * 3 + DAYOFYEAR(d.dia),
            11
        ) AS hora_saida,

        -- Alguns dias terão vagas sem utilização
        MOD(
            v.numero + DAYOFYEAR(d.dia),
            5
        ) AS dia_sem_movimento

    FROM vaga v
    CROSS JOIN datas d
    CROSS JOIN horarios h

    WHERE v.fk_estacionamento = 1
)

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

select * from empresa;

select * from estacionamento where id_estacionamento = 1;

select * from sensor_medida order by dt_hora_leitura desc;

USE parkVision;

SELECT
    v.id_vaga,
    v.bloco,
    v.numero,
    v.fk_estacionamento,
    e.nome AS nome_estacionamento
FROM vaga v
JOIN estacionamento e
    ON v.fk_estacionamento = e.id_estacionamento
WHERE v.id_vaga IN (1, 2, 3);


SELECT
    sm.id_sensor_medida,
    sm.leitura_sensor,
    sm.dt_hora_leitura,
    sm.fk_vaga,
    v.fk_estacionamento
FROM sensor_medida sm
JOIN vaga v
    ON sm.fk_vaga = v.id_vaga
WHERE v.fk_estacionamento = 1
ORDER BY sm.id_sensor_medida DESC
LIMIT 15;


SELECT
    NOW() AS horario_atual,
    MAX(sm.dt_hora_leitura) AS ultima_leitura,
    TIMESTAMPDIFF(
        SECOND,
        MAX(sm.dt_hora_leitura),
        NOW()
    ) AS segundos_desde_ultima_leitura
FROM sensor_medida sm
JOIN vaga v
    ON sm.fk_vaga = v.id_vaga
WHERE v.fk_estacionamento = 1
AND sm.dt_hora_leitura >=
    DATE_SUB(NOW(), INTERVAL 24 SECOND);
    
    
    SELECT
    FLOOR(
        MOD(UNIX_TIMESTAMP(sm.dt_hora_leitura), 24) / 2
    ) * 2 AS hora,

    ROUND(
        AVG(sm.leitura_sensor = 0) * 100,
        1
    ) AS percentual_ocupacao

FROM sensor_medida sm

JOIN vaga v
    ON v.id_vaga = sm.fk_vaga

WHERE v.fk_estacionamento = 1

AND sm.dt_hora_leitura >=
    DATE_SUB(NOW(), INTERVAL 600 SECOND)

AND sm.dt_hora_leitura <= NOW()

GROUP BY hora
ORDER BY hora;


SELECT *
FROM sensor_medida
ORDER BY id_sensor_medida DESC
LIMIT 15;

SELECT
    fk_vaga,
    COUNT(*) AS total_leituras,
    MAX(dt_hora_leitura) AS ultima_leitura
FROM sensor_medida
WHERE fk_vaga IN (13, 14, 15)
GROUP BY fk_vaga;


SELECT
    MAX(id_sensor_medida) AS ultimo_id,
    MAX(dt_hora_leitura) AS ultima_leitura
FROM sensor_medida;


SELECT *
FROM vaga
WHERE id_vaga IN (13, 14, 15);

select * from usuario;
select * from empresa;
select * from estacionamento;

select * From vaga where fk_estacionamento = 4;

INSERT INTO vaga (bloco, numero, fk_estacionamento)
VALUES
('A', 1, 4),
('A', 2, 4),
('A', 3, 4);

select * from vaga;

select * from sensor_medida where fk_vaga = 30;

SELECT
    v.fk_estacionamento,
    COUNT(*) AS total_leituras,
    SUM(sm.leitura_sensor = 1) AS leituras_ocupadas,
    SUM(sm.leitura_sensor = 0) AS leituras_livres,
    MAX(sm.dt_hora_leitura) AS ultima_leitura
FROM sensor_medida sm
JOIN vaga v
    ON v.id_vaga = sm.fk_vaga
WHERE sm.dt_hora_leitura >= NOW() - INTERVAL 168 SECOND
GROUP BY v.fk_estacionamento;