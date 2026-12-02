var express = require("express");
var router = express.Router();

var alertaController = require("../controllers/alertaController");

router.get("/ociosidade/:idEstacionamento", function (req, res) {
    alertaController.buscarOciosidade(req, res);
});

router.get("/historico/:idEstacionamento", function (req, res) {
    alertaController.buscarHistorico(req, res);
});

router.get("/recentes/:idEstacionamento", function (req, res) {
    alertaController.buscarRecentes(req, res);
});

router.get("/total-hoje/:idEstacionamento", function (req, res) {
    alertaController.contarAlertasHoje(req, res);
});

module.exports = router;