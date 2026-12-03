    var dashboardOperacionalModel = require("../models/dashboard_operacionalModel");

    // Garante que o id é um número inteiro - isIntenger
    function lerId(req, res) {
        var id = Number(req.params.idEstacionamento);
        if (!Number.isInteger(id) || id <= 0) {                                                                       
            res.status(400).send("idEstacionamento inválido!");
            return null;
        }
        return id;


    }

    function ocupacaoAtual(req, res) {
        var id = lerId(req, res);
        if (id === null) return;

        dashboardOperacionalModel.ocupacaoAtual(id)
            .then(function (resultado) {
                res.status(200).json(resultado[0]);
            })
            .catch(function (erro) {
                console.log("Erro ao buscar ocupação atual: ", erro.sqlMessage || erro);
                res.status(500).json(erro.sqlMessage || erro);
            });
    }

    function ocupacaoPorHorario(req, res) {
        var id = lerId(req, res);
        if (id === null) return;

        dashboardOperacionalModel.ocupacaoPorHorario(id)
            .then(function (resultado) {
                res.status(200).json(resultado);
            })
            .catch(function (erro) {
                console.log("Erro ao buscar ocupação por horário: ", erro.sqlMessage || erro);
                res.status(500).json(erro.sqlMessage || erro);
            });
    }

    function faturamentoAtual(req, res) {
        var id = lerId(req, res);
        if (id === null) return;

        dashboardOperacionalModel.faturamentoAtual(id)
            .then(function (resultado) {
                res.status(200).json(resultado[0]);
            })
            .catch(function (erro) {
                console.log("Erro ao buscar faturamento atual: ", erro.sqlMessage || erro);
                res.status(500).json(erro.sqlMessage || erro);
            });
    }

    function faturamentoUltimos7Dias(req, res) {
        var id = lerId(req, res);
        if (id === null) return;

        dashboardOperacionalModel.faturamentoUltimos7Dias(id)
            .then(function (resultado) {
                res.status(200).json(resultado);
            })
            .catch(function (erro) {
                console.log("Erro ao buscar faturamento dos últimos 7 dias: ", erro.sqlMessage || erro);
                res.status(500).json(erro.sqlMessage || erro);
            });
    }

    function meta(req, res) {
        var id = lerId(req, res);
        if (id === null) return;

        dashboardOperacionalModel.meta(id)
            .then(function (resultado) {
                res.status(200).json(resultado[0]);
            })
            .catch(function (erro) {
                console.log("Erro ao buscar meta: ", erro.sqlMessage || erro);
                res.status(500).json(erro.sqlMessage || erro);
            });
    }

    function atualizarMeta(req, res) {
        var id = lerId(req, res);
        if (id === null) return;

        var valorMeta = Number(req.body.meta);
        var percentual = Number(req.body.percentual);

        if (isNaN(valorMeta) || valorMeta < 0 || valorMeta > 99999999.99 ||
            isNaN(percentual) || percentual < 0 || percentual > 100) {
            return res.status(400).send("Meta ou percentual inválido!");
        }

        dashboardOperacionalModel.atualizarMeta(id, valorMeta, percentual)
            .then(function () {
                res.status(200).json({ meta: valorMeta, percentual: percentual });
            })
            .catch(function (erro) {
                console.log("Erro ao atualizar meta: ", erro.sqlMessage || erro);
                res.status(500).json(erro.sqlMessage || erro);
            });
    }

    function buscarNomeEstacionamento(req, res) {
        var id = lerId(req, res);
        if (id === null) return;

        dashboardOperacionalModel.buscarNomeEstacionamento(id)
            .then(function (resultado) {
                res.status(200).json(resultado[0]);
            })
            .catch(function (erro) {
                console.log("Erro ao buscar nome do estacionamento: ", erro.sqlMessage || erro);
                res.status(500).json(erro.sqlMessage || erro);
            });
    }

    module.exports = {
        meta,
        atualizarMeta,
        ocupacaoAtual,
        ocupacaoPorHorario,
        faturamentoAtual,
        faturamentoUltimos7Dias
        ,buscarNomeEstacionamento
    };
