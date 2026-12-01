var dashboardEstrategicaModel = require("../models/dashboard_estrategicaModel");

function buscarEvolucaoOciosidade(req, res) {
    var idEstacionamento = req.params.idEstacionamento;

    dashboardEstrategicaModel.evolucaoOciosidade(idEstacionamento)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar a evolução de ociosidade: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarOciosidadePorHorario(req, res) {
    var idEstacionamento = req.params.idEstacionamento;

    dashboardEstrategicaModel.ociosidadePorHorario(idEstacionamento)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar a ociosidade por horário: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarMaiorOciosidade(req, res) {
    var idEstacionamento = req.params.idEstacionamento;

    dashboardEstrategicaModel.maiorOciosidade(idEstacionamento)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar a maior ociosidade: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarTempoMedioPermanencia(req, res) {
    var idEstacionamento = req.params.idEstacionamento;

    dashboardEstrategicaModel.tempoMedioPermanencia(idEstacionamento)
        .then(function (resultado) {
            if (resultado && resultado.length > 0) {
                res.status(200).json(resultado[0]);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar o tempo médio de permanência: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarOciosidadePorDiaSemana(req, res) {

    var idEstacionamento = req.params.idEstacionamento;

    dashboardEstrategicaModel
        .ociosidadePorDiaSemana(idEstacionamento)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro);
        });
}

module.exports = {
    buscarEvolucaoOciosidade,
    buscarOciosidadePorHorario,
    buscarMaiorOciosidade,
    buscarOciosidadePorDiaSemana,
    buscarTempoMedioPermanencia
};