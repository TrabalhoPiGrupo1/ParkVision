var express = require("express");
var router = express.Router();

var dashboardOperacionalController = require("../controllers/dashboard_operacionalController");

// GET ocupacao-atual
router.get("/ocupacao-atual/:idEstacionamento", function (req, res) {
    dashboardOperacionalController.ocupacaoAtual(req, res);
});

// GET ocupacao-por-horario
router.get("/ocupacao-por-horario/:idEstacionamento", function (req, res) {
    dashboardOperacionalController.ocupacaoPorHorario(req, res);
});

// GET faturamento-atual (mês corrente)
router.get("/faturamento-atual/:idEstacionamento", function (req, res) {
    dashboardOperacionalController.faturamentoAtual(req, res);
});

// GET faturamento-ultimos-7-dias
router.get("/faturamento-ultimos-7-dias/:idEstacionamento", function (req, res) {
    dashboardOperacionalController.faturamentoUltimos7Dias(req, res);
});

// GET meta de faturamento
router.get("/meta/:idEstacionamento", function (req, res) {
    dashboardOperacionalController.meta(req, res);
});

// PUT meta de faturamento
router.put("/meta/:idEstacionamento", function (req, res) {
    dashboardOperacionalController.atualizarMeta(req, res);
});

// GET nome do estacionamento
router.get("/nomeEstacionamento/:idEstacionamento", function (req, res) {
    dashboardOperacionalController.buscarNomeEstacionamento(req, res);
});

module.exports = router;
