var cadastro_LeadModel = require("../models/cadastro_LeadModel");

function cadastrar(req, res) {
    var email = req.body.emailServer;

    if (!email || !email.includes("@")) {
        return res.status(400).send("Email inválido!");
    }

    cadastro_LeadModel.cadastrar(email)
        .then(function (resultado) {
            res.status(201).json(resultado);
        })
        .catch(function (erro) {
            console.log("Erro ao cadastrar lead:", erro.sqlMessage);
            if (erro.errno === 1062) {
                return res.status(409).send("Esse email já está cadastrado!");
            }
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = {
    cadastrar
};