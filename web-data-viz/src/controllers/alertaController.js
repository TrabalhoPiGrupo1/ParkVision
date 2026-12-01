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

module.exports = {
    buscarOciosidade
};
