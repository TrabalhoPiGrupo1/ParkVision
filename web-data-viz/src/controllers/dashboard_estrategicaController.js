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
function buscarTarifa(req, res) {
    responder(req, res, model.tarifa, "tarifa", true);
}

<<<<<<< Updated upstream
=======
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
>>>>>>> Stashed changes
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
    buscarTarifa,
    atualizarTarifa,
    buscarOciosidadeMedia,
    buscarOciosidadePorHorario
};