var db = require("../config/database");

function evolucaoOciosidade(idEstacionamento) {
    var instrucaoSql = `
        SELECT 
            FLOOR(DATEDIFF(CURDATE(), DATE(sm.dt_hora_leitura)) / 7) AS semana,
            WEEKDAY(sm.dt_hora_leitura) AS dia,
            ROUND(100 * AVG(sm.leitura_sensor = 0), 1) AS ociosidade_pct
        FROM sensor_medida sm
        JOIN vaga v ON v.id_vaga = sm.fk_vaga
        WHERE v.fk_estacionamento = ?
          AND sm.dt_hora_leitura >= DATE_SUB(CURDATE(), INTERVAL 27 DAY)
          AND sm.dt_hora_leitura <= NOW()
        GROUP BY semana, dia
        ORDER BY semana, dia
    `;

    return db.execute(instrucaoSql, [idEstacionamento])
        .then(function (resultado) {
            return resultado[0];
        });
}

function ociosidadePorHorario(idEstacionamento) {
    var instrucaoSql = `
        SELECT 
            HOUR(sm.dt_hora_leitura) AS hora,
            ROUND(100 * AVG(sm.leitura_sensor = 0), 1) AS ociosidade_pct
        FROM sensor_medida sm
        JOIN vaga v ON v.id_vaga = sm.fk_vaga
        WHERE v.fk_estacionamento = ?
          AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY)
          AND sm.dt_hora_leitura <= NOW()
        GROUP BY HOUR(sm.dt_hora_leitura)
        ORDER BY hora
    `;

    return db.execute(instrucaoSql, [idEstacionamento])
        .then(function (resultado) {
            return resultado[0];
        });
}

function maiorOciosidade(idEstacionamento) {
    var instrucaoSql = `
        SELECT 
            HOUR(sm.dt_hora_leitura) AS hora,
            ROUND(100 * AVG(sm.leitura_sensor = 0), 1) AS ociosidade_pct
        FROM sensor_medida sm
        JOIN vaga v ON v.id_vaga = sm.fk_vaga
        WHERE v.fk_estacionamento = ?
          AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY)
          AND sm.dt_hora_leitura <= NOW()
        GROUP BY HOUR(sm.dt_hora_leitura)
        ORDER BY ociosidade_pct DESC
        LIMIT 1
    `;

    return db.execute(instrucaoSql, [idEstacionamento])
        .then(function (resultado) {
            return resultado[0];
        });
}

function tempoMedioPermanencia(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            ROUND(AVG(permanencia.minutos), 0) AS tempo_medio_min,
            ROUND(AVG(permanencia.gasto), 2) AS gasto_medio
        FROM (
            SELECT
                TIMESTAMPDIFF(
                    MINUTE,
                    entrada.dt_hora_leitura,
                    saida.dt_hora_leitura
                ) AS minutos,

                CEIL(
                    TIMESTAMPDIFF(
                        MINUTE,
                        entrada.dt_hora_leitura,
                        saida.dt_hora_leitura
                    ) / 60
                ) * est.tarifa AS gasto

            FROM sensor_medida entrada

            JOIN vaga v
                ON v.id_vaga = entrada.fk_vaga

            JOIN estacionamento est
                ON est.id_estacionamento = v.fk_estacionamento

            JOIN sensor_medida saida
                ON saida.fk_vaga = entrada.fk_vaga
                AND saida.leitura_sensor = 0
                AND saida.dt_hora_leitura > entrada.dt_hora_leitura

            WHERE v.fk_estacionamento = ?
              AND entrada.leitura_sensor = 1
              AND entrada.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY)
              AND entrada.dt_hora_leitura <= NOW()

              AND saida.dt_hora_leitura = (
                  SELECT MIN(s.dt_hora_leitura)
                  FROM sensor_medida s
                  WHERE s.fk_vaga = entrada.fk_vaga
                    AND s.leitura_sensor = 0
                    AND s.dt_hora_leitura > entrada.dt_hora_leitura
              )

              AND NOT EXISTS (
                  SELECT 1
                  FROM sensor_medida anterior
                  WHERE anterior.fk_vaga = entrada.fk_vaga
                    AND anterior.dt_hora_leitura < entrada.dt_hora_leitura
                    AND anterior.dt_hora_leitura = (
                        SELECT MAX(a.dt_hora_leitura)
                        FROM sensor_medida a
                        WHERE a.fk_vaga = entrada.fk_vaga
                          AND a.dt_hora_leitura < entrada.dt_hora_leitura
                    )
                    AND anterior.leitura_sensor = 1
              )

        ) AS permanencia
    `;

    return db.execute(instrucaoSql, [idEstacionamento])
        .then(function (resultado) {
            return resultado[0][0];
        });
}

function ociosidadePorDiaSemana(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            WEEKDAY(sm.dt_hora_leitura) AS dia,
            ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_pct
        FROM sensor_medida sm
        JOIN vaga v
            ON sm.id_vaga = v.id_vaga
        WHERE v.id_estacionamento = ${idEstacionamento}
            AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        GROUP BY WEEKDAY(sm.dt_hora_leitura)
        ORDER BY dia;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

module.exports = {
    evolucaoOciosidade,
    ociosidadePorHorario,
    maiorOciosidade,
    ociosidadePorDiaSemana,
    tempoMedioPermanencia
};
