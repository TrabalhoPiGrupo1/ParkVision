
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
module.exports = router;
