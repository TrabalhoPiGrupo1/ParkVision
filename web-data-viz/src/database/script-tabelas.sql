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

INSERT INTO vaga (bloco, numero, fk_estacionamento)
VALUES
('A', 1, 4),
('A', 2, 4),
('A', 3, 4);

