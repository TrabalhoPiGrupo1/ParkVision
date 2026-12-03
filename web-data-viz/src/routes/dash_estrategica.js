var express = require("express");
var router = express.Router();

var dashboardEstrategicaController = require("../controllers/dashboard_estrategicaController");

<<<<<<< Updated upstream
router.get("/ociosidade-media/:idEstacionamento", function (req, res) {
    dashboardEstrategicaController.buscarOciosidadeMedia(req, res);
});

router.get("/ociosidade-horario/:idEstacionamento", function (req, res) {
    dashboardEstrategicaController.buscarOciosidadePorHorario(req, res);
});
=======
router.get("/tarifa/:idEstacionamento", controller.buscarTarifa);
router.put("/tarifa/:idEstacionamento", controller.atualizarTarifa);
    
router.get("/ociosidade-media/:idEstacionamento", controller.buscarOciosidadeMedia);
router.get("/ociosidade-horario/:idEstacionamento", controller.buscarOciosidadePorHorario);
router.get("/evolucao-ociosidade/:idEstacionamento", controller.buscarEvolucaoOciosidade);
router.get("/ociosidade-dia-semana/:idEstacionamento", controller.buscarOciosidadePorDiaSemana);
router.get("/tempo-medio-permanencia/:idEstacionamento", controller.buscarTempoMedioPermanencia);
>>>>>>> Stashed changes

module.exports = router;