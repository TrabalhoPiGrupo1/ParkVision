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

// Gráfico: % de ocupação a cada 2 horas, no dia de hoje, entre 08h e 20h
function ocupacaoPorHorario(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            FLOOR(HOUR(sm.dt_hora_leitura) / 2) * 2 AS hora,
            ROUND(AVG(sm.leitura_sensor) * 100, 1) AS percentual_ocupacao
        FROM sensor_medida sm
        JOIN vaga v ON v.id_vaga = sm.fk_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
          AND DATE(sm.dt_hora_leitura) = CURDATE()
          AND HOUR(sm.dt_hora_leitura) BETWEEN 8 AND 21
        GROUP BY hora
        ORDER BY hora;
    `;
    return database.executar(instrucaoSql);
}

module.exports = {
    ocupacaoAtual,
    ocupacaoPorHorario
};