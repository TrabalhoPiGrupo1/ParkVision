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

// evita gravar o mesmo alerta duas vezes quando duas telas consultam ao mesmo tempo
var gravandoAlerta = {};

function nivelDoUltimoAlerta(linhas) {
    if (!linhas || linhas.length == 0) {
        return "";
    }

    try {
        return JSON.parse(linhas[0].descricao).nivel || "";
    } catch (erro) {
        return "";
    }
}

// grava na tabela alerta quando o nível muda em relação ao último alerta gravado
async function registrarAlertaSeMudou(idEstacionamento, dados) {
    if (gravandoAlerta[idEstacionamento]) {
        return false;
    }

    gravandoAlerta[idEstacionamento] = true;

    try {
        var ultimoAlerta = await alertaModel.buscarUltimoAlerta(idEstacionamento);

        if (nivelDoUltimoAlerta(ultimoAlerta) == dados.nivel) {
            return false;
        }

        var leitura = await alertaModel.buscarUltimaLeitura(idEstacionamento);
        var idLeitura = leitura[0].id_sensor_medida;

        if (idLeitura == null) {
            return false;
        }

        var descricao = JSON.stringify({
            nivel: dados.nivel,
            ociosidade: dados.ociosidade,
            vagasLivres: dados.vagasLivres,
            totalVagas: dados.totalVagas
        });

        await alertaModel.inserirAlerta(descricao, idLeitura);
        return true;
    } finally {
        gravandoAlerta[idEstacionamento] = false;
    }
}

async function buscarOciosidade(req, res) {
    var idEstacionamento = Number(req.params.idEstacionamento);

    if (!Number.isInteger(idEstacionamento) || idEstacionamento <= 0) {
        res.status(400).send("O id do estacionamento é inválido!");
        return;
    }

    try {
        var resultado = await alertaModel.buscarOciosidade(idEstacionamento);
        var totalVagas = Number(resultado[0].total_vagas);
        var vagasLivres = Number(resultado[0].vagas_livres);

        if (totalVagas == 0) {
            res.status(204).send("Nenhuma leitura encontrada para esse estacionamento!");
            return;
        }

        var ociosidade = Math.round((vagasLivres / totalVagas) * 1000) / 10;

        var dados = {
            totalVagas: totalVagas,
            vagasLivres: vagasLivres,
            ociosidade: ociosidade,
            nivel: classificarOciosidade(ociosidade)
        };

        dados.registrou = await registrarAlertaSeMudou(idEstacionamento, dados);

        res.status(200).json(dados);
    } catch (erro) {
        console.log("Houve um erro ao buscar a ociosidade: ", erro);
        res.status(500).json(erro.sqlMessage || erro.message || String(erro));
    }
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