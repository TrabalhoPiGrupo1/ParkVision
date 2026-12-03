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

function buscarTarifa(req, res) {
    responder(req, res, model.tarifa, "tarifa", true);
}

function atualizarTarifa(req, res) {
    var id = lerId(req, res);
    if (id === null) return;

    var valor = req.body.tarifa;
    var tarifa = Number(valor);

    if (valor === undefined || valor === "" || isNaN(tarifa) || tarifa < 0 || tarifa > 999.99) {
        return res.status(400).send("Tarifa inválida! Use um valor entre 0 e 999,99.");
    }

    model.atualizarTarifa(id, tarifa)
        .then(function () {
            res.status(200).json({ tarifa: tarifa });
        })
        .catch(function (erro) {
            console.log("Erro em atualizarTarifa: ", erro.sqlMessage || erro);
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



function buscarNomeEstacionamento(req, res) {
    // Valida id e retorna a primeira linha (objeto) com o campo 'nome'
    responder(req, res, model.buscarNomeEstacionamento, "buscarNomeEstacionamento", true);
}

module.exports = {
    buscarTarifa,
    atualizarTarifa,
    buscarOciosidadeMedia,
    buscarOciosidadePorHorario,
    buscarEvolucaoOciosidade,
    buscarOciosidadePorDiaSemana,
    buscarTempoMedioPermanencia
    ,buscarNomeEstacionamento
};
