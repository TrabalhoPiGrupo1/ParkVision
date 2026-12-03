var database = require("../database/config");

<<<<<<< Updated upstream
function obterOciosidadeMedia(idEstacionamento) {
=======
function tarifa(idEstacionamento) {
    var instrucaoSql = `
      SELECT tarifa 
      FROM estacionamento WHERE id_estacionamento = ${idEstacionamento}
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
>>>>>>> Stashed changes
    var instrucaoSql = `
        SELECT 
            COUNT(DISTINCT v.id_vaga) AS total_vagas,
            SUM(CASE WHEN sm.leitura_sensor = 1 THEN 1 ELSE 0 END) AS vagas_livres,
            ROUND((SUM(CASE WHEN sm.leitura_sensor = 1 THEN 1 ELSE 0 END) / COUNT(DISTINCT v.id_vaga)) * 100, 2) AS ociosidade_media
        FROM vaga v
        JOIN sensor_medida sm ON sm.fk_vaga = v.id_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
          AND sm.dt_hora_leitura >= (NOW() - INTERVAL 30 DAY)
          AND sm.id_sensor_medida = (
              SELECT MAX(id_sensor_medida) 
              FROM sensor_medida 
              WHERE fk_vaga = v.id_vaga
          );
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function obterOciosidadePorHorario(idEstacionamento) {
    var instrucaoSql = `
        SELECT 
            DATE_FORMAT(sm.dt_hora_leitura, '%H:00') AS horario,
            ROUND(
                (SUM(CASE WHEN sm.leitura_sensor = 1 THEN 1 ELSE 0 END) / COUNT(sm.id_sensor_medida)) * 100, 
            2) AS percentual_ociosidade
        FROM sensor_medida sm
        JOIN vaga v ON sm.fk_vaga = v.id_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
          AND sm.dt_hora_leitura >= (NOW() - INTERVAL 30 DAY)
        GROUP BY DATE_FORMAT(sm.dt_hora_leitura, '%H:00')
        ORDER BY HORARIO;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
<<<<<<< Updated upstream
    obterOciosidadeMedia,
    obterOciosidadePorHorario
=======
    tarifa,
    atualizarTarifa,
    ociosidadeMedia,
    ociosidadePorHorario,
    evolucaoOciosidade,
    ociosidadePorDiaSemana,
    tempoMedioPermanencia
>>>>>>> Stashed changes
};