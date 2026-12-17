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



-- Execute este script no banco de dados do projeto (MySQL 8.0+).
-- As views consultam todos os estacionamentos, mantendo o id para o filtro
-- realizado nos models. As expressões de data simulada foram preservadas.

-- ============================================================
-- VIEWS COMPARTILHADAS
-- ============================================================

CREATE VIEW vw_nome_estacionamento AS
SELECT id_estacionamento, nome
FROM estacionamento;

-- ============================================================
-- DASHBOARD ESTRATÉGICA
-- ============================================================

CREATE VIEW vw_tarifa_estacionamento AS
SELECT id_estacionamento, tarifa
FROM estacionamento;

CREATE VIEW vw_ociosidade_media AS
SELECT
    e.id_estacionamento,
    ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_media
FROM estacionamento e
LEFT JOIN vaga v
    ON v.fk_estacionamento = e.id_estacionamento
LEFT JOIN sensor_medida sm
    ON sm.fk_vaga = v.id_vaga
    AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 720 SECOND)
    AND sm.dt_hora_leitura <= NOW()
GROUP BY e.id_estacionamento;

CREATE VIEW vw_ociosidade_por_horario AS
SELECT
    v.fk_estacionamento AS id_estacionamento,
    MOD(UNIX_TIMESTAMP(sm.dt_hora_leitura), 24) AS hora,
    ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_pct
FROM sensor_medida sm
JOIN vaga v
    ON sm.fk_vaga = v.id_vaga
WHERE sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 720 SECOND)
  AND sm.dt_hora_leitura <= NOW()
GROUP BY v.fk_estacionamento, hora;

CREATE VIEW vw_evolucao_ociosidade AS
SELECT
    v.fk_estacionamento AS id_estacionamento,
    FLOOR(UNIX_TIMESTAMP(NOW()) / 168)
        - FLOOR(UNIX_TIMESTAMP(sm.dt_hora_leitura) / 168) AS semana,
    MOD(FLOOR(UNIX_TIMESTAMP(sm.dt_hora_leitura) / 24), 7) AS dia,
    ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_pct
FROM sensor_medida sm
JOIN vaga v
    ON sm.fk_vaga = v.id_vaga
WHERE sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 672 SECOND)
  AND sm.dt_hora_leitura <= NOW()
GROUP BY v.fk_estacionamento, semana, dia
HAVING semana BETWEEN 0 AND 3;

CREATE VIEW vw_ociosidade_por_dia_semana AS
SELECT
    v.fk_estacionamento AS id_estacionamento,
    MOD(FLOOR(UNIX_TIMESTAMP(sm.dt_hora_leitura) / 24), 7) AS dia,
    ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_pct
FROM sensor_medida sm
JOIN vaga v
    ON sm.fk_vaga = v.id_vaga
WHERE sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 720 SECOND)
  AND sm.dt_hora_leitura <= NOW()
GROUP BY v.fk_estacionamento, dia;

CREATE VIEW vw_tempo_medio_permanencia AS
SELECT
    e.id_estacionamento,
    ROUND(AVG(t.tempo_segundos) * 60, 0) AS tempo_medio_min,
    ROUND(AVG(t.tempo_segundos) * MAX(e.tarifa), 2) AS gasto_medio
FROM estacionamento e
LEFT JOIN (
    SELECT
        v.fk_estacionamento AS id_estacionamento,
        TIMESTAMPDIFF(
            SECOND,
            LAG(sm.dt_hora_leitura) OVER (
                PARTITION BY sm.fk_vaga
                ORDER BY sm.dt_hora_leitura, sm.id_sensor_medida
            ),
            sm.dt_hora_leitura
        ) AS tempo_segundos,
        LAG(sm.leitura_sensor) OVER (
            PARTITION BY sm.fk_vaga
            ORDER BY sm.dt_hora_leitura, sm.id_sensor_medida
        ) AS leitura_anterior,
        sm.leitura_sensor
    FROM sensor_medida sm
    JOIN vaga v
        ON sm.fk_vaga = v.id_vaga
    WHERE sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 720 SECOND)
      AND sm.dt_hora_leitura <= NOW()
) t
    ON t.id_estacionamento = e.id_estacionamento
    AND t.leitura_sensor = 0
    AND t.leitura_anterior = 1
    AND t.tempo_segundos > 0
GROUP BY e.id_estacionamento;

-- ============================================================
-- DASHBOARD OPERACIONAL
-- ============================================================

CREATE VIEW vw_ocupacao_atual AS
SELECT
    e.id_estacionamento,
    COUNT(v.id_vaga) AS total_vagas,
    COALESCE(SUM(sm.leitura_sensor = 1), 0) AS vagas_ocupadas,
    COALESCE(SUM(sm.leitura_sensor = 0), 0) AS vagas_livres
FROM estacionamento e
LEFT JOIN vaga v
    ON v.fk_estacionamento = e.id_estacionamento
LEFT JOIN sensor_medida sm
    ON sm.fk_vaga = v.id_vaga
    AND sm.id_sensor_medida = (
        SELECT MAX(sm2.id_sensor_medida)
        FROM sensor_medida sm2
        WHERE sm2.fk_vaga = v.id_vaga
    )
GROUP BY e.id_estacionamento;

CREATE VIEW vw_ocupacao_por_horario AS
SELECT
    v.fk_estacionamento AS id_estacionamento,
    FLOOR(MOD(UNIX_TIMESTAMP(sm.dt_hora_leitura), 24) / 2) * 2 AS hora,
    ROUND(AVG(sm.leitura_sensor) * 100, 1) AS percentual_ocupacao
FROM sensor_medida sm
JOIN vaga v
    ON v.id_vaga = sm.fk_vaga
WHERE sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 24 SECOND)
  AND sm.dt_hora_leitura <= NOW()
GROUP BY v.fk_estacionamento, hora;

CREATE VIEW vw_faturamento_atual AS
WITH relogio AS (
    SELECT
        CAST(
            FLOOR(UNIX_TIMESTAMP('2026-12-03 20:19:00') / 24)
            AS SIGNED
        ) AS dia_base,
        CAST(
            FLOOR(UNIX_TIMESTAMP(NOW()) / 24)
            AS SIGNED
        ) AS dia_atual
),
calendario AS (
    SELECT
        dia_base,
        TIMESTAMPADD(DAY, dia_atual - dia_base, '2026-12-03')
            AS data_simulada
    FROM relogio
)
SELECT
    e.id_estacionamento,
    MONTH(c.data_simulada) AS mes,
    YEAR(c.data_simulada) AS ano,
    COALESCE(
        ROUND(SUM(
            CASE
                WHEN sm.leitura_sensor = 1 THEN e.tarifa
                ELSE 0
            END
        ), 2), 0
    ) AS faturamento_atual
FROM calendario c
CROSS JOIN estacionamento e
LEFT JOIN vaga v
    ON v.fk_estacionamento = e.id_estacionamento
LEFT JOIN sensor_medida sm
    ON sm.fk_vaga = v.id_vaga
    AND sm.dt_hora_leitura >= FROM_UNIXTIME(
        (c.dia_base + DATEDIFF(
            DATE_FORMAT(c.data_simulada, '%Y-%m-01'),
            '2026-12-03'
        )) * 24
    )
    AND sm.dt_hora_leitura <= NOW()
GROUP BY e.id_estacionamento, MONTH(c.data_simulada), YEAR(c.data_simulada);

CREATE VIEW vw_faturamento_ultimos_7_dias AS
SELECT
    v.fk_estacionamento AS id_estacionamento,
    FLOOR(UNIX_TIMESTAMP(sm.dt_hora_leitura) / 24) AS dia_simulado,
    DATE_FORMAT(
        TIMESTAMPADD(
            DAY,
            CAST(FLOOR(UNIX_TIMESTAMP(sm.dt_hora_leitura) / 24) AS SIGNED)
            - CAST(FLOOR(UNIX_TIMESTAMP('2026-12-03 20:19:00') / 24) AS SIGNED),
            '2026-12-03'
        ),
        '%d/%m'
    ) AS data,
    ROUND(SUM(
        CASE
            WHEN sm.leitura_sensor = 1 THEN e.tarifa
            ELSE 0
        END
    ), 2) AS faturamento
FROM sensor_medida sm
JOIN vaga v
    ON v.id_vaga = sm.fk_vaga
JOIN estacionamento e
    ON e.id_estacionamento = v.fk_estacionamento
WHERE sm.dt_hora_leitura >= FROM_UNIXTIME(
    (FLOOR(UNIX_TIMESTAMP(NOW()) / 24) - 6) * 24
)
  AND sm.dt_hora_leitura <= NOW()
GROUP BY v.fk_estacionamento, dia_simulado, data;

CREATE VIEW vw_meta_faturamento AS
SELECT
    id_estacionamento,
    meta_faturamento,
    percentual_meta
FROM estacionamento;
