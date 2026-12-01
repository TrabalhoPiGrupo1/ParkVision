var express = require("express");
var router = express.Router();

var alertaController = require("../controllers/alertaController");

router.get("/ociosidade/:idEstacionamento", function (req, res) {
    alertaController.buscarOciosidade(req, res);
});

module.exports = router;
