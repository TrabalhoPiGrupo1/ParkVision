var database = require("../database/config");

// =====================================================
// CONSULTAR TARIFA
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
// OCIOSIDADE MÉDIA DOS ÚLTIMOS 720 SEGUNDOS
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
              INTERVAL 720 SECOND
          )

          AND sm.dt_hora_leitura <= NOW();
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// OCIOSIDADE POR HORA SIMULADA
// =====================================================

function ociosidadePorHorario(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            MOD(
                UNIX_TIMESTAMP(sm.dt_hora_leitura),
                24
            ) AS hora,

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
              INTERVAL 720 SECOND
          )

          AND sm.dt_hora_leitura <= NOW()

        GROUP BY hora

        ORDER BY hora;
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// EVOLUÇÃO HISTÓRICA DAS 4 SEMANAS SIMULADAS
// =====================================================

function evolucaoOciosidade(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            FLOOR(UNIX_TIMESTAMP(NOW()) / 168)
            - FLOOR(
                UNIX_TIMESTAMP(sm.dt_hora_leitura) / 168
            ) AS semana,

            MOD(
                FLOOR(
                    UNIX_TIMESTAMP(sm.dt_hora_leitura) / 24
                ),
                7
            ) AS dia,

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
              INTERVAL 672 SECOND
          )

          AND sm.dt_hora_leitura <= NOW()

        GROUP BY semana, dia

        HAVING semana BETWEEN 0 AND 3

        ORDER BY semana, dia;
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// OCIOSIDADE MÉDIA POR DIA SIMULADO DA SEMANA
// =====================================================

function ociosidadePorDiaSemana(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            MOD(
                FLOOR(
                    UNIX_TIMESTAMP(sm.dt_hora_leitura) / 24
                ),
                7
            ) AS dia,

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
              INTERVAL 720 SECOND
          )

          AND sm.dt_hora_leitura <= NOW()

        GROUP BY dia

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
                AVG(t.tempo_segundos) * 60,
                0
            ) AS tempo_medio_min,

            ROUND(
                AVG(t.tempo_segundos) * MAX(e.tarifa),
                2
            ) AS gasto_medio

        FROM (

            SELECT
                TIMESTAMPDIFF(
                    SECOND,

                    LAG(sm.dt_hora_leitura) OVER (
                        PARTITION BY sm.fk_vaga
                        ORDER BY
                            sm.dt_hora_leitura,
                            sm.id_sensor_medida
                    ),

                    sm.dt_hora_leitura

                ) AS tempo_segundos,

                LAG(sm.leitura_sensor) OVER (
                    PARTITION BY sm.fk_vaga
                    ORDER BY
                        sm.dt_hora_leitura,
                        sm.id_sensor_medida
                ) AS leitura_anterior,

                sm.leitura_sensor

            FROM sensor_medida sm

            JOIN vaga v
                ON sm.fk_vaga = v.id_vaga

            WHERE v.fk_estacionamento = ${idEstacionamento}

              AND sm.dt_hora_leitura >= DATE_SUB(
                  NOW(),
                  INTERVAL 720 SECOND
              )

              AND sm.dt_hora_leitura <= NOW()

        ) t

        JOIN estacionamento e
            ON e.id_estacionamento = ${idEstacionamento}

        WHERE t.leitura_sensor = 0

          AND t.leitura_anterior = 1

          AND t.tempo_segundos > 0;
    `;

    return database.executar(instrucaoSql);
}

// =====================================================
// BUSCAR NOME DO ESTACIONAMENTO
// =====================================================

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
    tarifa,
    atualizarTarifa,
    ociosidadeMedia,
    ociosidadePorHorario,
    evolucaoOciosidade,
    ociosidadePorDiaSemana,
    tempoMedioPermanencia,
    buscarNomeEstacionamento
};