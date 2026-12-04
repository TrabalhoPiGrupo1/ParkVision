var database = require("../database/config");

function buscarOciosidade(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            COUNT(*) AS total_vagas,

            SUM(
                CASE
                    WHEN sm.leitura_sensor = 0
                    THEN 1
                    ELSE 0
                END
            ) AS vagas_livres

        FROM vaga v

        JOIN sensor_medida sm
            ON sm.fk_vaga = v.id_vaga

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

function buscarHistorico(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            a.id_alerta,
            a.dt_alerta,
            a.descricao

        FROM alerta a

        JOIN sensor_medida sm
            ON sm.id_sensor_medida = a.fk_sensor_medida

        JOIN vaga v
            ON v.id_vaga = sm.fk_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

        ORDER BY a.dt_alerta DESC, a.id_alerta DESC

        LIMIT 50;
    `;

    return database.executar(instrucaoSql);
}

function buscarRecentes(idEstacionamento, limite_linhas) {

    var instrucaoSql = `
        SELECT
            a.id_alerta,
            a.dt_alerta,
            a.descricao

        FROM alerta a

        JOIN sensor_medida sm
            ON sm.id_sensor_medida = a.fk_sensor_medida

        JOIN vaga v
            ON v.id_vaga = sm.fk_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

        ORDER BY a.dt_alerta DESC, a.id_alerta DESC

        LIMIT ${limite_linhas};
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

// CONTAGEM DE ALERTAS DO DIA SIMULADO

function contarAlertasHoje(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            COUNT(*) AS total_alertas

        FROM alerta a

        JOIN sensor_medida sm
            ON sm.id_sensor_medida = a.fk_sensor_medida

        JOIN vaga v
            ON v.id_vaga = sm.fk_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

          AND a.dt_alerta >= FROM_UNIXTIME(
              FLOOR(UNIX_TIMESTAMP(NOW()) / 24) * 24
          )

          AND a.dt_alerta <= NOW();
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

function buscarUltimoAlerta(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            a.id_alerta,
            a.descricao

        FROM alerta a

        JOIN sensor_medida sm
            ON sm.id_sensor_medida = a.fk_sensor_medida

        JOIN vaga v
            ON v.id_vaga = sm.fk_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento}

        ORDER BY a.dt_alerta DESC, a.id_alerta DESC

        LIMIT 1;
    `;

    return database.executar(instrucaoSql);
}

function buscarUltimaLeitura(idEstacionamento) {

    var instrucaoSql = `
        SELECT
            MAX(sm.id_sensor_medida) AS id_sensor_medida

        FROM sensor_medida sm

        JOIN vaga v
            ON v.id_vaga = sm.fk_vaga

        WHERE v.fk_estacionamento = ${idEstacionamento};
    `;

    return database.executar(instrucaoSql);
}

function inserirAlerta(descricao, fkSensorMedida) {

    var descricaoSegura = String(descricao).replace(/'/g, "''");

    var instrucaoSql = `
        INSERT INTO alerta
            (dt_alerta, descricao, fk_sensor_medida)

        VALUES (
            NOW(),
            '${descricaoSegura}',
            ${Number(fkSensorMedida)}
        );
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

module.exports = {
    buscarOciosidade,
    buscarHistorico,
    buscarRecentes,
    contarAlertasHoje,
    buscarUltimoAlerta,
    buscarUltimaLeitura,
    inserirAlerta
};