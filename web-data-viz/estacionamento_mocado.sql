USE parkVision;

-- Estacionamento principal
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
    1,
    'ParkVision - Unidade Centro',
    'ativo',
    '2026-11-01',
    12.00,
    1,
    1,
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


USE parkVision;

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

SELECT
    CASE
        WHEN dia_sem_movimento = 0 THEN 0

        WHEN hora >= hora_entrada
         AND hora < hora_saida THEN 1

        ELSE 0
    END AS leitura_sensor,

    TIMESTAMP(dia, MAKETIME(hora, 0, 0)),

    id_vaga

FROM simulacao

-- Não gerar leituras futuras para o dia atual
WHERE TIMESTAMP(dia, MAKETIME(hora, 0, 0)) <= NOW()

ORDER BY dia, hora, id_vaga;


SELECT
    v.id_vaga,
    v.bloco,
    v.numero,
    sm.leitura_sensor,
    CASE
        WHEN sm.leitura_sensor = 1 THEN 'Ocupada'
        WHEN sm.leitura_sensor = 0 THEN 'Livre'
        ELSE 'Sem leitura'
    END AS status_vaga,
    sm.dt_hora_leitura
FROM vaga v
LEFT JOIN sensor_medida sm
    ON sm.fk_vaga = v.id_vaga
    AND sm.id_sensor_medida = (
        SELECT MAX(sm2.id_sensor_medida)
        FROM sensor_medida sm2
        WHERE sm2.fk_vaga = v.id_vaga
    )
WHERE v.fk_estacionamento = 1
ORDER BY v.bloco, v.numero;

SELECT
    DATE(sm.dt_hora_leitura) AS data,
    COUNT(*) AS total_leituras,
    SUM(sm.leitura_sensor = 1) AS ocupadas,
    SUM(sm.leitura_sensor = 0) AS livres
FROM sensor_medida sm
JOIN vaga v
    ON v.id_vaga = sm.fk_vaga
WHERE v.fk_estacionamento = 1
GROUP BY DATE(sm.dt_hora_leitura)
ORDER BY data;

UPDATE estacionamento
SET
    nome = 'ParkVision - Unidade Centro',
    status_estacionamento = 'ativo',
    dt_cadastro = '2026-11-01',
    tarifa = 12.00,
    fk_endereco = 1,
    fk_empresa = 1,
    meta_faturamento = 5000.00,
    percentual_meta = 70.00
WHERE id_estacionamento = 1;

select * from empresa;