var database = require("../database/config");

// OCUPAÇÃO ATUAL
function ocupacaoAtual(idEstacionamento) {

    var instrucaoSql = `
        SELECT total_vagas, vagas_ocupadas, vagas_livres
        FROM vw_ocupacao_atual
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// OCUPAÇÃO POR HORÁRIO SIMULADO
function ocupacaoPorHorario(idEstacionamento) {

    var instrucaoSql = `
        SELECT hora, percentual_ocupacao
        FROM vw_ocupacao_por_horario
        WHERE id_estacionamento = ${idEstacionamento}
        ORDER BY hora;
    `;

    return database.executar(instrucaoSql);
}

// FATURAMENTO DO MÊS SIMULADO
function faturamentoAtual(idEstacionamento) {

    var instrucaoSql = `
        SELECT mes, ano, faturamento_atual
        FROM vw_faturamento_atual
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// FATURAMENTO DOS ÚLTIMOS 7 DIAS SIMULADOS
function faturamentoUltimos7Dias(idEstacionamento) {

    var instrucaoSql = `
        SELECT dia_simulado, data, faturamento
        FROM vw_faturamento_ultimos_7_dias
        WHERE id_estacionamento = ${idEstacionamento}
        ORDER BY dia_simulado;
    `;

    return database.executar(instrucaoSql);
}

// CONSULTAR META DE FATURAMENTO
function meta(idEstacionamento) {

    var instrucaoSql = `
        SELECT meta_faturamento, percentual_meta
        FROM vw_meta_faturamento
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// ATUALIZAR META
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

// BUSCAR NOME DO ESTACIONAMENTO
function buscarNomeEstacionamento(idEstacionamento) {

    var instrucaoSql = `
        SELECT nome
        FROM vw_nome_estacionamento
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// EXPORTAÇÕES
module.exports = {
    meta,
    atualizarMeta,
    ocupacaoAtual,
    ocupacaoPorHorario,
    faturamentoAtual,
    faturamentoUltimos7Dias,
    buscarNomeEstacionamento
};