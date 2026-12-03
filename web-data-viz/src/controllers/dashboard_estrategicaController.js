var model = require("../models/dashboard_estrategicaModel");

function lerId(req, res) {
    var id = Number(req.params.idEstacionamento);
    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).send("idEstacionamento inválido!");
        return null;
    }
    return id;
}

// Evita repetir o mesmo then/catch em cada função
function responder(req, res, funcaoModel, nome, soPrimeiraLinha) {
    var id = lerId(req, res);
    if (id === null) return;

    funcaoModel(id)
        .then(function (resultado) {
            res.status(200).json(soPrimeiraLinha ? resultado[0] : resultado);
        })
        .catch(function (erro) {
            console.log("Erro em " + nome + ": ", erro.sqlMessage || erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

function buscarOciosidadeMedia(req, res) {
    responder(req, res, model.ociosidadeMedia, "ociosidadeMedia", true);
}
function buscarOciosidadePorHorario(req, res) {
    responder(req, res, model.ociosidadePorHorario, "ociosidadePorHorario", false);
}
function buscarEvolucaoOciosidade(req, res) {
    responder(req, res, model.evolucaoOciosidade, "evolucaoOciosidade", false);
}
function buscarOciosidadePorDiaSemana(req, res) {
    responder(req, res, model.ociosidadePorDiaSemana, "ociosidadePorDiaSemana", false);
}
function buscarTempoMedioPermanencia(req, res) {
    responder(req, res, model.tempoMedioPermanencia, "tempoMedioPermanencia", true);
}

module.exports = {
    buscarOciosidadeMedia,
    buscarOciosidadePorHorario,
    buscarEvolucaoOciosidade,
    buscarOciosidadePorDiaSemana,
    buscarTempoMedioPermanencia
};