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
    meta_faturamento DECIMAL(10,2) DEFAULT 0,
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

INSERT INTO endereco (logradouro, bairro, CEP, numero, cidade)
VALUES ('Rua Teste', 'Centro', '01000000', '100', 'São Paulo');

INSERT INTO empresa (nome_fantasia, cnpj, dt_cadastro, codigo_validacao, razao_social)
VALUES ('Empresa Teste', '12345678000199', CURDATE(), 'ABC12', 'Empresa Teste LTDA');

INSERT INTO cargo (id_cargo, nome) VALUES 
(1, 'Gerente'),
(2, 'Supervisor'),
(3, 'Analista');

INSERT INTO usuario (nome, cpf, email, usuario, senha, fk_empresa, fk_cargo)
VALUES ('Guilherme', '12121212111', 'guilherme@email.com', 'guilherme.adm', '123456', 1, 1);

INSERT INTO estacionamento (nome, status_estacionamento, dt_cadastro, tarifa, fk_endereco, fk_empresa)
VALUES ('Teste', 'ativo', CURDATE(), 10.00, 1, 1);

INSERT INTO vaga (bloco, numero, fk_estacionamento)
VALUES ('A', 1, 1), ('A', 2, 1), ('A', 3, 1), ('A', 4, 1);

INSERT INTO sensor_medida (leitura_sensor, dt_hora_leitura, fk_vaga) VALUES
(1, NOW(), 1), (0, NOW(), 2),
(1, '2026-11-30 06:00:00', 1), (1, '2026-11-30 06:00:00', 2), (1, '2026-11-30 06:00:00', 3), (0, '2026-11-30 06:00:00', 4),
(1, '2026-11-30 08:00:00', 1), (1, '2026-11-30 08:00:00', 2), (1, '2026-11-30 08:00:00', 3), (0, '2026-11-30 08:00:00', 4),
(1, '2026-11-30 10:00:00', 1), (1, '2026-11-30 10:00:00', 2), (0, '2026-11-30 10:00:00', 3), (0, '2026-11-30 10:00:00', 4),
(1, '2026-11-30 12:00:00', 1), (0, '2026-11-30 12:00:00', 2), (1, '2026-11-30 12:00:00', 3), (0, '2026-11-30 12:00:00', 4),
(1, '2026-11-30 14:00:00', 1), (0, '2026-11-30 14:00:00', 2), (0, '2026-11-30 14:00:00', 3), (0, '2026-11-30 14:00:00', 4),
(0, '2026-11-30 16:00:00', 1), (0, '2026-11-30 16:00:00', 2), (0, '2026-11-30 16:00:00', 3), (0, '2026-11-30 16:00:00', 4),
(0, '2026-11-30 18:00:00', 1), (1, '2026-11-30 18:00:00', 2), (0, '2026-11-30 18:00:00', 3), (0, '2026-11-30 18:00:00', 4),
(1, '2026-11-30 20:00:00', 1), (0, '2026-11-30 20:00:00', 2), (1, '2026-11-30 20:00:00', 3), (0, '2026-11-30 20:00:00', 4),
(1, '2026-11-30 22:00:00', 1), (1, '2026-11-30 22:00:00', 2), (1, '2026-11-30 22:00:00', 3), (0, '2026-11-30 22:00:00', 4),
(1,'2026-11-03 12:00:00',1),(1,'2026-11-03 12:00:00',2),(1,'2026-11-03 12:00:00',3),(0,'2026-11-03 12:00:00',4),
(1,'2026-11-04 12:00:00',1),(1,'2026-11-04 12:00:00',2),(1,'2026-11-04 12:00:00',3),(0,'2026-11-04 12:00:00',4),
(1,'2026-11-05 12:00:00',1),(1,'2026-11-05 12:00:00',2),(0,'2026-11-05 12:00:00',3),(0,'2026-11-05 12:00:00',4),
(1,'2026-11-06 12:00:00',1),(1,'2026-11-06 12:00:00',2),(0,'2026-11-06 12:00:00',3),(0,'2026-11-06 12:00:00',4),
(1,'2026-11-07 12:00:00',1),(0,'2026-11-07 12:00:00',2),(0,'2026-11-07 12:00:00',3),(0,'2026-11-07 12:00:00',4),
(0,'2026-11-08 12:00:00',1),(0,'2026-11-08 12:00:00',2),(0,'2026-11-08 12:00:00',3),(0,'2026-11-08 12:00:00',4),
(1,'2026-11-09 12:00:00',1),(1,'2026-11-09 12:00:00',2),(1,'2026-11-09 12:00:00',3),(0,'2026-11-09 12:00:00',4),
(1,'2026-11-10 12:00:00',1),(1,'2026-11-10 12:00:00',2),(0,'2026-11-10 12:00:00',3),(0,'2026-11-10 12:00:00',4),
(1,'2026-11-11 12:00:00',1),(1,'2026-11-11 12:00:00',2),(1,'2026-11-11 12:00:00',3),(0,'2026-11-11 12:00:00',4),
(1,'2026-11-12 12:00:00',1),(1,'2026-11-12 12:00:00',2),(0,'2026-11-12 12:00:00',3),(0,'2026-11-12 12:00:00',4),
(1,'2026-11-13 12:00:00',1),(1,'2026-11-13 12:00:00',2),(0,'2026-11-13 12:00:00',3),(0,'2026-11-13 12:00:00',4),
(1,'2026-11-14 12:00:00',1),(0,'2026-11-14 12:00:00',2),(0,'2026-11-14 12:00:00',3),(0,'2026-11-14 12:00:00',4),
(1,'2026-11-15 12:00:00',1),(0,'2026-11-15 12:00:00',2),(0,'2026-11-15 12:00:00',3),(0,'2026-11-15 12:00:00',4),
(1,'2026-11-16 12:00:00',1),(1,'2026-11-16 12:00:00',2),(0,'2026-11-16 12:00:00',3),(0,'2026-11-16 12:00:00',4),
(1,'2026-11-17 12:00:00',1),(1,'2026-11-17 12:00:00',2),(0,'2026-11-17 12:00:00',3),(0,'2026-11-17 12:00:00',4),
(1,'2026-11-18 12:00:00',1),(1,'2026-11-18 12:00:00',2),(0,'2026-11-18 12:00:00',3),(0,'2026-11-18 12:00:00',4),
(1,'2026-11-19 12:00:00',1),(0,'2026-11-19 12:00:00',2),(0,'2026-11-19 12:00:00',3),(0,'2026-11-19 12:00:00',4),
(1,'2026-11-20 12:00:00',1),(1,'2026-11-20 12:00:00',2),(0,'2026-11-20 12:00:00',3),(0,'2026-11-20 12:00:00',4),
(1,'2026-11-21 12:00:00',1),(0,'2026-11-21 12:00:00',2),(0,'2026-11-21 12:00:00',3),(0,'2026-11-21 12:00:00',4),
(0,'2026-11-22 12:00:00',1),(0,'2026-11-22 12:00:00',2),(0,'2026-11-22 12:00:0x0',3),(0,'2026-11-22 12:00:00',4),
(1,'2026-11-23 12:00:00',1),(1,'2026-11-23 12:00:00',2),(0,'2026-11-23 12:00:00',3),(0,'2026-11-23 12:00:00',4),
(1,'2026-11-24 12:00:00',1),(1,'2026-11-24 12:00:00',2),(0,'2026-11-24 12:00:00',3),(0,'2026-11-24 12:00:00',4),
(1,'2026-11-25 12:00:00',1),(1,'2026-11-25 12:00:00',2),(0,'2026-11-25 12:00:00',3),(0,'2026-11-25 12:00:00',4),
(1,'2026-11-26 12:00:00',1),(0,'2026-11-26 12:00:00',2),(0,'2026-11-26 12:00:00',3),(0,'2026-11-26 12:00:00',4),
(1,'2026-11-27 12:00:00',1),(0,'2026-11-27 12:00:00',2),(0,'2026-11-27 12:00:00',3),(0,'2026-11-27 12:00:00',4),
(0,'2026-11-28 12:00:00',1),(0,'2026-11-28 12:00:00',2),(0,'2026-11-28 12:00:00',3),(0,'2026-11-28 12:00:00',4),
(0,'2026-11-29 12:00:00',1),(0,'2026-11-29 12:00:00',2),(0,'2026-11-29 12:00:00',3),(0,'2026-11-29 12:00:00',4);
