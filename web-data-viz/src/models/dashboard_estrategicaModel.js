var database = require("../database/config");

// CONSULTAR TARIFA
function tarifa(idEstacionamento) {

    var instrucaoSql = `
        SELECT tarifa
        FROM vw_tarifa_estacionamento
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// ATUALIZAR TARIFA
function atualizarTarifa(idEstacionamento, valor) {

    var instrucaoSql = `
        UPDATE estacionamento
        SET tarifa = ${valor}
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// OCIOSIDADE MÉDIA DOS ÚLTIMOS 720 SEGUNDOS
function ociosidadeMedia(idEstacionamento) {

    var instrucaoSql = `
        SELECT ociosidade_media
        FROM vw_ociosidade_media
        WHERE id_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

// OCIOSIDADE POR HORA SIMULADA
function ociosidadePorHorario(idEstacionamento) {

    var instrucaoSql = `
        SELECT hora, ociosidade_pct
        FROM vw_ociosidade_por_horario
        WHERE id_estacionamento = ${idEstacionamento}
        ORDER BY hora;
    `;

    return database.executar(instrucaoSql);
}

// EVOLUÇÃO HISTÓRICA DAS 4 SEMANAS SIMULADAS
function evolucaoOciosidade(idEstacionamento) {

    var instrucaoSql = `
        SELECT semana, dia, ociosidade_pct
        FROM vw_evolucao_ociosidade
        WHERE id_estacionamento = ${idEstacionamento}
        ORDER BY semana, dia;
    `;

    return database.executar(instrucaoSql);
}

// OCIOSIDADE MÉDIA POR DIA SIMULADO DA SEMANA
function ociosidadePorDiaSemana(idEstacionamento) {

    var instrucaoSql = `
        SELECT dia, ociosidade_pct
        FROM vw_ociosidade_por_dia_semana
        WHERE id_estacionamento = ${idEstacionamento}
        ORDER BY dia;
    `;

    return database.executar(instrucaoSql);
}

// TEMPO MÉDIO DE PERMANÊNCIA E GASTO MÉDIO
function tempoMedioPermanencia(idEstacionamento) {

    var instrucaoSql = `
        SELECT tempo_medio_min, gasto_medio
        FROM vw_tempo_medio_permanencia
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
    tarifa,
    atualizarTarifa,
    ociosidadeMedia,
    ociosidadePorHorario,
    evolucaoOciosidade,
    ociosidadePorDiaSemana,
    tempoMedioPermanencia,
    buscarNomeEstacionamento
};