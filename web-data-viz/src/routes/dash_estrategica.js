var express = require("express");
var router = express.Router();

var controller = require("../controllers/dashboard_estrategicaController");

router.get("/tarifa/:idEstacionamento", controller.buscarTarifa);
router.put("/tarifa/:idEstacionamento", controller.atualizarTarifa);
router.get("/nomeEstacionamento/:idEstacionamento", controller.buscarNomeEstacionamento);
    
router.get("/ociosidade-media/:idEstacionamento", controller.buscarOciosidadeMedia);
router.get("/ociosidade-horario/:idEstacionamento", controller.buscarOciosidadePorHorario);
router.get("/evolucao-ociosidade/:idEstacionamento", controller.buscarEvolucaoOciosidade);
router.get("/ociosidade-dia-semana/:idEstacionamento", controller.buscarOciosidadePorDiaSemana);
router.get("/tempo-medio-permanencia/:idEstacionamento", controller.buscarTempoMedioPermanencia);

module.exports = router;
