var express = require("express");
var router = express.Router();

var dashboardEstrategicaController = require("../controllers/dashboard_estrategicaController");

router.get("/evolucao-ociosidade/:idEstacionamento", function (req, res) {
    dashboardEstrategicaController.buscarEvolucaoOciosidade(req, res);
});

router.get("/ociosidade-horario/:idEstacionamento", function (req, res) {
    dashboardEstrategicaController.buscarOciosidadePorHorario(req, res);
});

router.get("/maior-ociosidade/:idEstacionamento", function (req, res) {
    dashboardEstrategicaController.buscarMaiorOciosidade(req, res);
});

router.get("/tempo-medio-permanencia/:idEstacionamento", function (req, res) {
    dashboardEstrategicaController.buscarTempoMedioPermanencia(req, res);
});

router.get("/ociosidade-dia-semana/:idEstacionamento", function (req, res) {
    dashboardEstrategicaController.buscarOciosidadePorDiaSemana(req, res);
});

module.exports = router;