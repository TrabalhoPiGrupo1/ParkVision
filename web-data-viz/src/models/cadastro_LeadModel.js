var database = require("../database/config");

function cadastrar(email) {
    var instrucaoSql = `
        INSERT INTO leads (email, dt_registro)
        VALUES ('${email}', CURRENT_TIMESTAMP());
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    cadastrar
};