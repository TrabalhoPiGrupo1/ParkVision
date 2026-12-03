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
          AND DATE(sm.dt_hora_leitura) = '2026-11-30'
          AND HOUR(sm.dt_hora_leitura) BETWEEN 8 AND 21
        GROUP BY hora
        ORDER BY hora;
    `;
    return database.executar(instrucaoSql);
}

// Faturamento é calculado a partir do tempo em que cada vaga ficou ocupada.
// Para cada leitura com sensor = 1, o intervalo até a próxima leitura da mesma
// vaga é convertido em horas e multiplicado pela tarifa fixa de R$ 10,00/hora.
var subconsultaOcupacao = function (idEstacionamento) {
    return `
        SELECT
            sm.fk_vaga,
            sm.leitura_sensor,
            sm.dt_hora_leitura,
            LEAD(sm.dt_hora_leitura) OVER (
                PARTITION BY sm.fk_vaga ORDER BY sm.dt_hora_leitura
            ) AS proxima_leitura
        FROM sensor_medida sm
        JOIN vaga v ON v.id_vaga = sm.fk_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
    `;
};

// KPI: resultado do faturamento do mês atual + mês real para exibir no título
function faturamentoAtual(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            MONTH(CURDATE()) AS mes,
            YEAR(CURDATE()) AS ano,
            COALESCE(ROUND(SUM(
                TIMESTAMPDIFF(SECOND, t.dt_hora_leitura, t.proxima_leitura) / 3600 * e.tarifa
            ), 2), 0) AS faturamento_atual
        FROM (${subconsultaOcupacao(idEstacionamento)}) t
        JOIN vaga v ON v.id_vaga = t.fk_vaga
        JOIN estacionamento e ON e.id_estacionamento = v.fk_estacionamento
        WHERE t.leitura_sensor = 1
          AND t.proxima_leitura IS NOT NULL
          AND t.dt_hora_leitura >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
          AND t.dt_hora_leitura < DATE_FORMAT(CURDATE() + INTERVAL 1 MONTH, '%Y-%m-01');
    `;
    return database.executar(instrucaoSql);
}


function faturamentoUltimos7Dias(idEstacionamento) {
    var instrucaoSql = `
        WITH leituras AS (
            SELECT
                sm.fk_vaga,
                sm.leitura_sensor,
                sm.dt_hora_leitura,
                LEAD(sm.dt_hora_leitura) OVER (
                    PARTITION BY sm.fk_vaga
                    ORDER BY sm.dt_hora_leitura, sm.id_sensor_medida
                ) AS proxima_leitura
            FROM sensor_medida sm
            JOIN vaga v ON v.id_vaga = sm.fk_vaga
            WHERE v.fk_estacionamento = ${idEstacionamento}
        )

        SELECT
            DATE(l.dt_hora_leitura) AS data,
            ROUND(
                SUM(
                    TIMESTAMPDIFF(
                        SECOND,
                        l.dt_hora_leitura,
                        LEAST(
                            l.proxima_leitura,
                            DATE(l.dt_hora_leitura) + INTERVAL 1 DAY
                        )
                    ) / 3600 * e.tarifa
                ), 2
            ) AS faturamento

        FROM leituras l
        JOIN vaga v ON v.id_vaga = l.fk_vaga
        JOIN estacionamento e
            ON e.id_estacionamento = v.fk_estacionamento

        WHERE l.leitura_sensor = 1
          AND l.proxima_leitura IS NOT NULL
          AND l.proxima_leitura > l.dt_hora_leitura
          AND l.dt_hora_leitura >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
          AND l.dt_hora_leitura < CURDATE() + INTERVAL 1 DAY

        GROUP BY DATE(l.dt_hora_leitura)
        ORDER BY data;
    `;

    return database.executar(instrucaoSql);
}


function meta(idEstacionamento) {
    var instrucaoSql = `
        SELECT meta_faturamento, percentual_meta
        FROM estacionamento
        WHERE id_estacionamento = ${idEstacionamento};
    `;
    return database.executar(instrucaoSql);
}

function atualizarMeta(idEstacionamento, valorMeta, percentual) {
    var instrucaoSql = `
        UPDATE estacionamento
        SET meta_faturamento = ${valorMeta}, percentual_meta = ${percentual}
        WHERE id_estacionamento = ${idEstacionamento};
    `;
    return database.executar(instrucaoSql);
}

function buscarNomeEstacionamento(idEstacionamento) {
    var instrucaoSql = `SELECT nome FROM estacionamento WHERE id_estacionamento = ${idEstacionamento}`;
    return database.executar(instrucaoSql);
}

function meta(idEstacionamento) {
    var instrucaoSql = `
        SELECT meta_faturamento, percentual_meta
        FROM estacionamento
        WHERE id_estacionamento = ${idEstacionamento};
    `;
    return database.executar(instrucaoSql);
}

function atualizarMeta(idEstacionamento, valorMeta, percentual) {
    var instrucaoSql = `
        UPDATE estacionamento
        SET meta_faturamento = ${valorMeta}, percentual_meta = ${percentual}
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
    faturamentoUltimos7Dias
    ,buscarNomeEstacionamento
};
