var database = require("../database/config");

function tarifa(idEstacionamento) {
    var instrucaoSql = `
        SELECT tarifa
        FROM estacionamento
        WHERE id_estacionamento = ${idEstacionamento};
    `;
    return database.executar(instrucaoSql);
}

function atualizarTarifa(idEstacionamento, valor) {
    var instrucaoSql = `
        UPDATE estacionamento
        SET tarifa = ${valor}
        WHERE id_estacionamento = ${idEstacionamento};
    `;
    return database.executar(instrucaoSql);
}

function ociosidadeMedia(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_media
        FROM sensor_medida sm
        JOIN vaga v ON sm.fk_vaga = v.id_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
          AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY);
    `;
    return database.executar(instrucaoSql);
}

function ociosidadePorHorario(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            HOUR(sm.dt_hora_leitura) AS hora,
            ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_pct
        FROM sensor_medida sm
        JOIN vaga v ON sm.fk_vaga = v.id_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
          AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        GROUP BY HOUR(sm.dt_hora_leitura)
        ORDER BY hora;
    `;
    return database.executar(instrucaoSql);
}

function evolucaoOciosidade(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            DATE(sm.dt_hora_leitura) AS data,
            ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_pct
        FROM sensor_medida sm
        JOIN vaga v ON sm.fk_vaga = v.id_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
          AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        GROUP BY DATE(sm.dt_hora_leitura)
        ORDER BY data;
    `;
    return database.executar(instrucaoSql);
}

function ociosidadePorDiaSemana(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            WEEKDAY(sm.dt_hora_leitura) AS dia,
            ROUND(AVG(sm.leitura_sensor = 0) * 100, 1) AS ociosidade_pct
        FROM sensor_medida sm
        JOIN vaga v ON sm.fk_vaga = v.id_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
          AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        GROUP BY WEEKDAY(sm.dt_hora_leitura)
        ORDER BY dia;
    `;
    return database.executar(instrucaoSql);
}

// MySQL 8+ (usa LAG): tempo entre leitura 1 (entrada) e a próxima leitura 0 (saída) na mesma vaga
function tempoMedioPermanencia(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            ROUND(AVG(TIMESTAMPDIFF(MINUTE, entrada, saida)), 0) AS tempo_medio_minutos
        FROM (
            SELECT
                sm.leitura_sensor,
                sm.dt_hora_leitura AS saida,
                LAG(sm.leitura_sensor) OVER (PARTITION BY sm.fk_vaga ORDER BY sm.dt_hora_leitura) AS leitura_anterior,
                LAG(sm.dt_hora_leitura) OVER (PARTITION BY sm.fk_vaga ORDER BY sm.dt_hora_leitura) AS entrada
            FROM sensor_medida sm
            JOIN vaga v ON sm.fk_vaga = v.id_vaga
            WHERE v.fk_estacionamento = ${idEstacionamento}
              AND sm.dt_hora_leitura >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        ) t
        WHERE t.leitura_sensor = 0 AND t.leitura_anterior = 1;
    `;
    return database.executar(instrucaoSql);
}

module.exports = {
    tarifa,
    atualizarTarifa,
    ociosidadeMedia,
    ociosidadePorHorario,
    evolucaoOciosidade,
    ociosidadePorDiaSemana,
    tempoMedioPermanencia
};