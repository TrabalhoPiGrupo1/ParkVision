const express = require("express");
const router = express.Router();
const cadastro_LeadController = require("../controllers/cadastro_LeadController");

router.post("/", cadastro_LeadController.cadastrar);

module.exports = router;