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
    meta_faturamento DECIMAL(10,2) DEFAULT 0.00,
    percentual_meta DECIMAL(5,2) DEFAULT 0,
    CONSTRAINT chk_meta CHECK (percentual_meta >= 0 AND percentual_meta <= 100) 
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
    CONSTRAINT fk_alerta_sensor FOREIGN KEY (fk_sensor_medida) REFERENCES sensor_medida(id_sensor_medida),
);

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
select * from sensor_medida;
select * from leads;
