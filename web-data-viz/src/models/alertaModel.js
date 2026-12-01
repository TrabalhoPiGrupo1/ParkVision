var database = require("../database/config");

function buscarOciosidade(idEstacionamento) {
    var instrucaoSql = `
        SELECT
            COUNT(*) AS total_vagas,
            SUM(CASE WHEN sm.leitura_sensor = 0 THEN 1 ELSE 0 END) AS vagas_livres
        FROM vaga v
        JOIN sensor_medida sm ON sm.fk_vaga = v.id_vaga
        WHERE v.fk_estacionamento = ${idEstacionamento}
          AND sm.id_sensor_medida = (
              SELECT MAX(id_sensor_medida)
              FROM sensor_medida
              WHERE fk_vaga = v.id_vaga
          );
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarOciosidade
};
