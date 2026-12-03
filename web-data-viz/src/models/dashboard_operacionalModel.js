var database = require("../database/config");

function ocupacaoAtual(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            COUNT(v.id_vaga) AS total_vagas,
            COALESCE(SUM(sm.leitura_sensor = 1), 0) AS vagas_ocupadas,
            COALESCE(SUM(sm.leitura_sensor = 0), 0) AS vagas_livres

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


function ocupacaoPorHorario(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            FLOOR(
                MOD(UNIX_TIMESTAMP(sm.dt_hora_leitura), 24) / 2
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


var subconsultaOcupacao = function (idEstacionamento) {

    return `
        SELECT
            sm.fk_vaga,
            sm.leitura_sensor,
            sm.dt_hora_leitura,

            LEAD(sm.dt_hora_leitura) OVER (
                PARTITION BY sm.fk_vaga
                ORDER BY sm.dt_hora_leitura
            ) AS proxima_leitura

        FROM sensor_medida sm

        JOIN vaga v
            ON v.id_vaga = sm.fk_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}
    `;
};


function faturamentoAtual(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            MONTH(CURDATE()) AS mes,
            YEAR(CURDATE()) AS ano,

            COALESCE(
                ROUND(
                    SUM(
                        TIMESTAMPDIFF(
                            SECOND,
                            t.dt_hora_leitura,
                            t.proxima_leitura
                        )
                    ),
                    2
                ),
                0
            ) AS faturamento_atual

        FROM (${subconsultaOcupacao(idEstacionamento)}) t

        JOIN vaga v
            ON v.id_vaga = t.fk_vaga

        JOIN estacionamento e
            ON e.id_estacionamento = v.fk_estacionamento

        WHERE t.leitura_sensor = 1

          AND t.proxima_leitura IS NOT NULL

          AND t.dt_hora_leitura >=
              DATE_FORMAT(CURDATE(), '%Y-%m-01')

          AND t.dt_hora_leitura <
              DATE_FORMAT(
                  CURDATE() + INTERVAL 1 MONTH,
                  '%Y-%m-01'
              );
    `;

    return database.executar(instrucaoSql);
}


// =====================================================
// FATURAMENTO DOS ÚLTIMOS 7 DIAS SIMULADOS
// 1 segundo = 1 hora
// 24 segundos = 1 dia
// =====================================================

function faturamentoUltimos7Dias(idEstacionamento) {

    var instrucaoSql = `
        WITH RECURSIVE dias AS (

            SELECT
                FLOOR(UNIX_TIMESTAMP(NOW()) / 24) AS dia

            UNION ALL

            SELECT dia - 1
            FROM dias

            WHERE dia >
                FLOOR(UNIX_TIMESTAMP(NOW()) / 24) - 6

        ),

        leituras AS (

            SELECT
                sm.fk_vaga,
                sm.leitura_sensor,

                UNIX_TIMESTAMP(
                    sm.dt_hora_leitura
                ) AS inicio,

                LEAD(
                    UNIX_TIMESTAMP(sm.dt_hora_leitura)
                ) OVER (
                    PARTITION BY sm.fk_vaga
                    ORDER BY
                        sm.dt_hora_leitura,
                        sm.id_sensor_medida
                ) AS fim

            FROM sensor_medida sm

            JOIN vaga v
                ON v.id_vaga = sm.fk_vaga

            WHERE v.fk_estacionamento = ${idEstacionamento}

              AND sm.dt_hora_leitura >= FROM_UNIXTIME(
                  (
                      FLOOR(UNIX_TIMESTAMP(NOW()) / 24) - 6
                  ) * 24 - 5
              )

              AND sm.dt_hora_leitura <= NOW()

        )

        SELECT
            d.dia AS dia_simulado,

            DATE_FORMAT(
                TIMESTAMPADD(
                    DAY,

                    CAST(d.dia AS SIGNED) -
                    CAST(
                        FLOOR(
                            UNIX_TIMESTAMP(
                                '2026-12-03 19:00:00'
                            ) / 24
                        ) AS SIGNED
                    ),

                    '2026-12-03'
                ),
                '%d/%m'
            ) AS data,

            COALESCE(
                ROUND(
                    SUM(
                        (
                            LEAST(
                                l.fim,
                                (d.dia + 1) * 24
                            )
                            -
                            GREATEST(
                                l.inicio,
                                d.dia * 24
                            )
                        ) * e.tarifa
                    ),
                    2
                ),
                0
            ) AS faturamento

        FROM dias d

        JOIN estacionamento e
            ON e.id_estacionamento = ${idEstacionamento}

        LEFT JOIN leituras l
            ON l.leitura_sensor = 1

            AND l.fim > l.inicio

            AND l.fim - l.inicio <= 5

            AND l.inicio < (d.dia + 1) * 24

            AND l.fim > d.dia * 24

        GROUP BY d.dia

        ORDER BY d.dia;
    `;

    return database.executar(instrucaoSql);
}


// =====================================================
// META DE FATURAMENTO
// =====================================================

function meta(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            meta_faturamento,
            percentual_meta

        FROM estacionamento

        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}


function atualizarMeta(idEstacionamento, valorMeta, percentual) {

    var instrucaoSql = `
        UPDATE estacionamento

        SET
            meta_faturamento = ${valorMeta},
            percentual_meta = ${percentual}

        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}


function buscarNomeEstacionamento(idEstacionamento) {

    var instrucaoSql = `
        SELECT nome
        FROM estacionamento
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}


// =====================================================
// EXPORTAÇÕES
// =====================================================

module.exports = {
    meta,
    atualizarMeta,
    ocupacaoAtual,
    ocupacaoPorHorario,
    faturamentoAtual,
    faturamentoUltimos7Dias,
    buscarNomeEstacionamento
};