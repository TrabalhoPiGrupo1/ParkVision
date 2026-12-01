
var dashboardEstrategicaModel = require("../models/dashboard_estrategicaModel");

exports.buscarEvolucaoOciosidade = async (req, res) => {
    try {
        const dados = await dashboardEstrategicaModel.evolucaoOciosidade(req.params.idEstacionamento);
        return res.status(200).json(dados);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ erro: "Erro ao buscar evolução de ociosidade." });
    }
};

exports.buscarOciosidadePorHorario = async (req, res) => {
    try {
        const dados = await dashboardEstrategicaModel.ociosidadePorHorario(req.params.idEstacionamento);
        return res.status(200).json(dados);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ erro: "Erro ao buscar ociosidade por horário." });
    }
};

exports.buscarMaiorOciosidade = async (req, res) => {
    try {
        const dados = await dashboardEstrategicaModel.maiorOciosidade(req.params.idEstacionamento);
        return res.status(200).json(dados);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ erro: "Erro ao buscar maior ociosidade." });
    }
};
