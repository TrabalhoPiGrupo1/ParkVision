
var database = require("../database/config");

// =====================================================
// BUSCAR TARIFA
// =====================================================

function tarifa(idEstacionamento) {

    var instrucaoSql = `
        SELECT tarifa
        FROM estacionamento
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// ATUALIZAR TARIFA
// =====================================================

function atualizarTarifa(idEstacionamento, valor) {

    var instrucaoSql = `
        UPDATE estacionamento
        SET tarifa = ${valor}
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// OCIOSIDADE MÉDIA DOS ÚLTIMOS 30 DIAS
// =====================================================

function ociosidadeMedia(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            ROUND(
                AVG(sm.leitura_sensor = 0) * 100,
                1
            ) AS ociosidade_media

        FROM sensor_medida sm

        JOIN vaga v
            ON sm.fk_vaga = v.id_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

          AND sm.dt_hora_leitura >= DATE_SUB(
              NOW(),
              INTERVAL 30 DAY
          );
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// OCIOSIDADE POR HORÁRIO
// =====================================================

function ociosidadePorHorario(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            HOUR(sm.dt_hora_leitura) AS hora,

            ROUND(
                AVG(sm.leitura_sensor = 0) * 100,
                1
            ) AS ociosidade_pct

        FROM sensor_medida sm

        JOIN vaga v
            ON sm.fk_vaga = v.id_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

          AND sm.dt_hora_leitura >= DATE_SUB(
              NOW(),
              INTERVAL 30 DAY
          )

        GROUP BY HOUR(sm.dt_hora_leitura)

        ORDER BY hora;
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// EVOLUÇÃO HISTÓRICA DAS ÚLTIMAS 4 SEMANAS
// =====================================================

function evolucaoOciosidade(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            TIMESTAMPDIFF(
                WEEK,
                DATE_SUB(
                    CURDATE(),
                    INTERVAL WEEKDAY(CURDATE()) DAY
                ),
                DATE_SUB(
                    DATE(sm.dt_hora_leitura),
                    INTERVAL WEEKDAY(sm.dt_hora_leitura) DAY
                )
            ) * -1 AS semana,

            WEEKDAY(sm.dt_hora_leitura) AS dia,

            ROUND(
                AVG(sm.leitura_sensor = 0) * 100,
                1
            ) AS ociosidade_pct

        FROM sensor_medida sm

        JOIN vaga v
            ON sm.fk_vaga = v.id_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

          AND sm.dt_hora_leitura >= DATE_SUB(
              DATE_SUB(
                  CURDATE(),
                  INTERVAL WEEKDAY(CURDATE()) DAY
              ),
              INTERVAL 3 WEEK
          )

          AND sm.dt_hora_leitura < DATE_ADD(
              CURDATE(),
              INTERVAL 1 DAY
          )

        GROUP BY semana, dia

        HAVING semana BETWEEN 0 AND 3

        ORDER BY semana, dia;
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// OCIOSIDADE MÉDIA POR DIA DA SEMANA
// =====================================================

function ociosidadePorDiaSemana(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            WEEKDAY(sm.dt_hora_leitura) AS dia,

            ROUND(
                AVG(sm.leitura_sensor = 0) * 100,
                1
            ) AS ociosidade_pct

        FROM sensor_medida sm

        JOIN vaga v
            ON sm.fk_vaga = v.id_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

          AND sm.dt_hora_leitura >= DATE_SUB(
              NOW(),
              INTERVAL 30 DAY
          )

        GROUP BY WEEKDAY(sm.dt_hora_leitura)

        ORDER BY dia;
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// TEMPO MÉDIO DE PERMANÊNCIA E GASTO MÉDIO
// =====================================================

function tempoMedioPermanencia(idEstacionamento) {

    var instrucaoSql = `
        SELECT

            ROUND(
                AVG(t.tempo_minutos),
                0
            ) AS tempo_medio_min,

            ROUND(
                AVG(t.tempo_minutos) / 60 * e.tarifa,
                2
            ) AS gasto_medio

        FROM (

            SELECT

                TIMESTAMPDIFF(
                    MINUTE,

                    LAG(sm.dt_hora_leitura) OVER (
                        PARTITION BY sm.fk_vaga
                        ORDER BY sm.dt_hora_leitura
                    ),

                    sm.dt_hora_leitura

                ) AS tempo_minutos,

                LAG(sm.leitura_sensor) OVER (
                    PARTITION BY sm.fk_vaga
                    ORDER BY sm.dt_hora_leitura
                ) AS leitura_anterior,

                sm.leitura_sensor

            FROM sensor_medida sm

            JOIN vaga v
                ON sm.fk_vaga = v.id_vaga

            WHERE v.fk_estacionamento = ${idEstacionamento}

              AND sm.dt_hora_leitura >= DATE_SUB(
                  NOW(),
                  INTERVAL 30 DAY
              )

        ) t

        JOIN estacionamento e
            ON e.id_estacionamento = ${idEstacionamento}

        WHERE t.leitura_sensor = 0

          AND t.leitura_anterior = 1

          AND t.tempo_minutos > 0;
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// EXPORTAÇÕES
// =====================================================

module.exports = {
    tarifa,
    atualizarTarifa,
    ociosidadeMedia,
    ociosidadePorHorario,
    evolucaoOciosidade,
    ociosidadePorDiaSemana,
    tempoMedioPermanencia
};
