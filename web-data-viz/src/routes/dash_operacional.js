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

module.exports = router;