var alertaModel = require("../models/alertaModel");

function classificarOciosidade(ociosidade) {
    if (ociosidade > 80) {
        return "critico";
    } else if (ociosidade >= 50) {
        return "atencao";
    } else {
        return "normal";
    }
}

function buscarOciosidade(req, res) {
    var idEstacionamento = Number(req.params.idEstacionamento);

    if (!Number.isInteger(idEstacionamento)) {
        res.status(400).send("O id do estacionamento é inválido!");
        return;
    }

    alertaModel.buscarOciosidade(idEstacionamento)
        .then(function (resultado) {
            var totalVagas = Number(resultado[0].total_vagas);
            var vagasLivres = Number(resultado[0].vagas_livres);

            if (totalVagas == 0) {
                res.status(204).send("Nenhuma leitura encontrada para esse estacionamento!");
                return;
            }

            var ociosidade = Math.round((vagasLivres / totalVagas) * 1000) / 10;

            res.status(200).json({
                totalVagas: totalVagas,
                vagasLivres: vagasLivres,
                ociosidade: ociosidade,
                nivel: classificarOciosidade(ociosidade)
            });
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar a ociosidade: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarHistorico(req, res) {
    var idEstacionamento = Number(req.params.idEstacionamento);

    if (!Number.isInteger(idEstacionamento) || idEstacionamento <= 0) {
        res.status(400).send("O id do estacionamento é inválido!");
        return;
    }

    alertaModel.buscarHistorico(idEstacionamento)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log("Erro ao buscar histórico de alertas:", erro);
            res.status(500).json(erro.sqlMessage || erro.message);
        });
}

function buscarRecentes(req, res) {

    const limite_linhas = 4;

    var idEstacionamento = Number(req.params.idEstacionamento);

    if (!Number.isInteger(idEstacionamento) || idEstacionamento <= 0) {
        res.status(400).send("O id do estacionamento é inválido!");
        return;
    }

    console.log(`Recuperando os ${limite_linhas} alertas mais recentes`);

    alertaModel.buscarRecentes(idEstacionamento, limite_linhas)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar os alertas recentes: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage || erro.message);
        });
}

function contarAlertasHoje(req, res) {
    var idEstacionamento = Number(req.params.idEstacionamento);

    if (!Number.isInteger(idEstacionamento) || idEstacionamento <= 0) {
        res.status(400).send("O id do estacionamento é inválido!");
        return;
    }

    alertaModel.contarAlertasHoje(idEstacionamento)
        .then(function (resultado) {
            res.status(200).json({
                totalAlertas: Number(resultado[0].total_alertas)
            });
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao contar os alertas do dia: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage || erro.message);
        });
}

module.exports = {
    buscarOciosidade,
    buscarHistorico,
    buscarRecentes,
    contarAlertasHoje
};