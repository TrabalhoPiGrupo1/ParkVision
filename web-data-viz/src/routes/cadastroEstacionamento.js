const express = require("express");
const router = express.Router();
const cadastroEstacionamentoController = require("../controllers/cadastroEstacionamentoController");

router.post("/", cadastroEstacionamentoController.cadastrar);
router.get("/listar/:idUsuario", cadastroEstacionamentoController.listar);

module.exports = router;