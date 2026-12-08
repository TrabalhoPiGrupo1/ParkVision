var cadastroEstacionamentoModel = require("../models/cadastroEstacionamentoModel");

function cadastrar(req, res) {
    var nome = req.body.nome;
    var codigoValidacao = req.body.codigoValidacao;
    var rua = req.body.rua;
    var bairro = req.body.bairro;
    var cep = req.body.cep;

    if (nome == undefined || nome.trim() == "") {
        res.status(400).send("Seu nome está undefined!");
    } else if (codigoValidacao == undefined || codigoValidacao.trim() == "") {
        res.status(400).send("Seu código de validação está undefined!");
    } else if (rua == undefined || rua.trim() == "") {
        res.status(400).send("Sua rua está undefined!");
    } else if (bairro == undefined || bairro.trim() == "") {
        res.status(400).send("Seu bairro está undefined!");
    } else if (cep == undefined || cep.trim() == "") {
        res.status(400).send("Seu CEP está undefined!");
    } else if (cep.replace("-", "").length != 8) {
        res.status(400).send("CEP inválido!");
    } else {

        var cepNumeros = cep.replace("-", "");
        var cepFormatado = cepNumeros.slice(0, 5) + "-" + cepNumeros.slice(5);

        cadastroEstacionamentoModel.buscarEmpresaPorCodigo(codigoValidacao.trim())
            .then(
                function (empresa) {
                    if (!empresa) {
                        res.status(404).send("Código de validação não encontrado!");
                    } else {
                        return cadastroEstacionamentoModel.cadastrar(
                            nome.trim(),
                            rua.trim(),
                            bairro.trim(),
                            cepFormatado,
                            empresa.id_empresa
                        ).then(
                            function (resultado) {
                                res.status(201).json(resultado);
                            }
                        );
                    }
                }
            ).catch(
                function (erro) {
                    console.log(erro);
                    console.log(
                        "\nHouve um erro ao realizar o cadastro! Erro: ",
                        erro.sqlMessage
                    );
                    res.status(500).json(erro.sqlMessage);
                }
            );
    }
}

function listar(req, res) {
    var idUsuario = req.params.idUsuario;

    console.log("Listando estacionamentos para idUsuario:", idUsuario);

    cadastroEstacionamentoModel.listarPorUsuario(idUsuario)
        .then(
            function (resultado) {
                console.log(`Encontrados ${resultado.length} estacionamentos`);

                if (resultado.length > 0) {
                    res.status(200).json(resultado);
                } else {
                    res.status(204).json([]);
                }
            }
        ).catch(
            function (erro) {
                console.log(erro);
                console.log("Houve um erro ao buscar os estacionamentos: ", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            }
        );
}

module.exports = {
    cadastrar,
    listar
}