var database = require("../database/config");

// OCUPAÇÃO ATUAL
function ocupacaoAtual(idEstacionamento) {

    // Conta o total de vagas do estacionamento e quantas estão ocupadas/livres.
    // Usa apenas a última leitura de sensor de cada vaga.
    var instrucaoSql = `
        SELECT
            COUNT(v.id_vaga) AS total_vagas,

            COALESCE(
                SUM(sm.leitura_sensor = 1), 0
            ) AS vagas_ocupadas,

            COALESCE(
                SUM(sm.leitura_sensor = 0), 0
            ) AS vagas_livres

        FROM vaga v

        LEFT JOIN sensor_medida sm
            ON sm.fk_vaga = v.id_vaga

            AND sm.id_sensor_medida = (
                SELECT MAX(sm2.id_sensor_medida)
                FROM sensor_medida sm2
                WHERE sm2.fk_vaga = v.id_vaga
            )

        WHERE v.fk_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// OCUPAÇÃO POR HORÁRIO SIMULADO
function ocupacaoPorHorario(idEstacionamento) {

    // Calcula o percentual médio de ocupação por faixa de 2 horas simuladas.
    // Considera só as leituras dos últimos 24 segundos (= 24h simuladas).
    var instrucaoSql = `
        SELECT
            FLOOR(
                MOD(
                    UNIX_TIMESTAMP(sm.dt_hora_leitura),
                    24
                ) / 2
            ) * 2 AS hora,

            ROUND(
                AVG(sm.leitura_sensor) * 100,
                1
            ) AS percentual_ocupacao

        FROM sensor_medida sm

        JOIN vaga v
            ON v.id_vaga = sm.fk_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

          AND sm.dt_hora_leitura >=
              DATE_SUB(NOW(), INTERVAL 24 SECOND)

          AND sm.dt_hora_leitura <= NOW()

        GROUP BY hora

        ORDER BY hora;
    `;

    return database.executar(instrucaoSql);
}

// FATURAMENTO DO MÊS SIMULADO
function faturamentoAtual(idEstacionamento) {

    // Calcula o faturamento do mês simulado atual (leituras ocupadas x tarifa).
    // Os CTEs "relogio" e "calendario" convertem o tempo real em datas simuladas.
    var instrucaoSql = `
        WITH relogio AS (

            SELECT

                CAST(
                    FLOOR(
                        UNIX_TIMESTAMP('2026-12-03 20:19:00') / 24
                    ) AS SIGNED
                ) AS dia_base,

                CAST(
                    FLOOR(UNIX_TIMESTAMP(NOW()) / 24)
                    AS SIGNED
                ) AS dia_atual

        ),

        calendario AS (

            SELECT
                dia_base,

                TIMESTAMPADD(
                    DAY,
                    dia_atual - dia_base,
                    '2026-12-03'
                ) AS data_simulada

            FROM relogio

        )

        SELECT

            MONTH(c.data_simulada) AS mes,

            YEAR(c.data_simulada) AS ano,

            COALESCE(
                ROUND(
                    SUM(
                        CASE
                            WHEN sm.leitura_sensor = 1
                            THEN e.tarifa
                            ELSE 0
                        END
                    ), 2
                ), 0
            ) AS faturamento_atual

        FROM calendario c

        JOIN estacionamento e
            ON e.id_estacionamento = ${idEstacionamento}

        LEFT JOIN vaga v
            ON v.fk_estacionamento = e.id_estacionamento

        LEFT JOIN sensor_medida sm
            ON sm.fk_vaga = v.id_vaga

            AND sm.dt_hora_leitura >= FROM_UNIXTIME(
                (
                    c.dia_base +

                    DATEDIFF(
                        DATE_FORMAT(
                            c.data_simulada,
                            '%Y-%m-01'
                        ),
                        '2026-12-03'
                    )
                ) * 24
            )

            AND sm.dt_hora_leitura <= NOW()

        GROUP BY
            MONTH(c.data_simulada),
            YEAR(c.data_simulada);
    `;

    return database.executar(instrucaoSql);
}

// FATURAMENTO DOS ÚLTIMOS 7 DIAS SIMULADOS
function faturamentoUltimos7Dias(idEstacionamento) {

    // Soma o faturamento por dia simulado nos últimos 7 dias (1 dia = 24 segundos).
    // Retorna a data formatada (dd/mm) e o valor, ordenados por dia.
    var instrucaoSql = `
        SELECT

            FLOOR(
                UNIX_TIMESTAMP(sm.dt_hora_leitura) / 24
            ) AS dia_simulado,

            DATE_FORMAT(

                TIMESTAMPADD(

                    DAY,

                    CAST(
                        FLOOR(
                            UNIX_TIMESTAMP(sm.dt_hora_leitura) / 24
                        ) AS SIGNED
                    )

                    -

                    CAST(
                        FLOOR(
                            UNIX_TIMESTAMP('2026-12-03 20:19:00') / 24
                        ) AS SIGNED
                    ),

                    '2026-12-03'

                ),

                '%d/%m'

            ) AS data,

            ROUND(

                SUM(

                    CASE

                        WHEN sm.leitura_sensor = 1

                        THEN e.tarifa

                        ELSE 0

                    END

                ),

                2

            ) AS faturamento

        FROM sensor_medida sm

        JOIN vaga v
            ON v.id_vaga = sm.fk_vaga

        JOIN estacionamento e
            ON e.id_estacionamento = v.fk_estacionamento

        WHERE v.fk_estacionamento = ${idEstacionamento}

          AND sm.dt_hora_leitura >= FROM_UNIXTIME(
              (
                  FLOOR(UNIX_TIMESTAMP(NOW()) / 24) - 6
              ) * 24
          )

          AND sm.dt_hora_leitura <= NOW()

        GROUP BY dia_simulado, data

        ORDER BY dia_simulado;
    `;

    return database.executar(instrucaoSql);
}

// CONSULTAR META DE FATURAMENTO
function meta(idEstacionamento) {

    // Busca a meta de faturamento e o percentual da meta do estacionamento.
    var instrucaoSql = `
        SELECT
            meta_faturamento,
            percentual_meta

        FROM estacionamento

        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// ATUALIZAR META
function atualizarMeta(idEstacionamento, valorMeta, percentual) {

    // Atualiza o valor da meta de faturamento e o percentual do estacionamento.
    var instrucaoSql = `
        UPDATE estacionamento

        SET
            meta_faturamento = ${valorMeta},
            percentual_meta = ${percentual}

        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// NOME DO ESTACIONAMENTO
function buscarNomeEstacionamento(idEstacionamento) {

    // Retorna o nome do estacionamento pelo seu id.
    var instrucaoSql = `
        SELECT nome

        FROM estacionamento

        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    meta,
    atualizarMeta,
    ocupacaoAtual,
    ocupacaoPorHorario,
    faturamentoAtual,
    faturamentoUltimos7Dias,
    buscarNomeEstacionamento
};

