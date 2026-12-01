var dashboardEstrategicaModel = require("../models/dashboard_estrategicaModel");

function buscarOciosidadeMedia(req, res) {
    var idEstacionamento = req.params.idEstacionamento;

    dashboardEstrategicaModel.obterOciosidadeMedia(idEstacionamento)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado[0]);
            } else {
                res.status(204).json({ ociosidade_media: 0, vagas_livres: 0 });
            }
        }).catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar a ociosidade média: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarOciosidadePorHorario(req, res) {
    var idEstacionamento = req.params.idEstacionamento;

    dashboardEstrategicaModel.obterOciosidadePorHorario(idEstacionamento)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        }).catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar o gráfico de ociosidade por horário: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = {
    buscarOciosidadeMedia,
    buscarOciosidadePorHorario
};