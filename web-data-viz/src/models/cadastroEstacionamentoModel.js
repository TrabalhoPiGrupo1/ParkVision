const db = require("../config/database");

async function buscarEmpresaPorCodigo(codigoValidacao) {
  const [linhas] = await db.execute(
    "SELECT id_empresa FROM empresa WHERE codigo_validacao = ?",
    [codigoValidacao]
  );

  return linhas[0] || null;
}

async function buscarEmpresaDoUsuario(idUsuario) {
  const [linhas] = await db.execute(
    "SELECT fk_empresa AS id_empresa FROM usuario WHERE id_usuario = ?",
    [idUsuario]
  );

  return linhas[0] || null;
}

async function cadastrar({ nome, rua, bairro, cep, fkEmpresa }) {
  const conexao = await db.getConnection();

  try {

    await conexao.beginTransaction();

    // Cadastro do endereço
    const [endereco] = await conexao.execute(
      "INSERT INTO endereco (logradouro, bairro, CEP) VALUES (?, ?, ?)",
      [rua, bairro, cep]
    );

    // Cadastro do estacionamento
    const [estacionamento] = await conexao.execute(
      `INSERT INTO estacionamento
        (nome, status_estacionamento, dt_cadastro,
         fk_endereco, fk_empresa, tarifa)
      VALUES (?, 'ativo', CURDATE(), ?, ?, 0.00)`,
      [nome, endereco.insertId, fkEmpresa]
    );

    // Recupera o ID do estacionamento cadastrado
    const idEstacionamento = estacionamento.insertId;

    await conexao.execute(
      `INSERT INTO vaga (bloco, numero, fk_estacionamento)
      VALUES
        ('A', 1, ?),
        ('A', 2, ?),
        ('A', 3, ?)`,
      [
        idEstacionamento,
        idEstacionamento,
        idEstacionamento
      ]
    );

    await conexao.commit();

    return {
      id_estacionamento: estacionamento.insertId,
      fk_endereco: endereco.insertId,
      fk_empresa: fkEmpresa,
    };

  } catch (erro) {

    await conexao.rollback();
    throw erro;

  } finally {

    conexao.release();

  }
}

async function listarPorUsuario(idUsuario) {
  const [linhas] = await db.execute(
    `SELECT e.id_estacionamento, e.nome,
            DATE_FORMAT(e.dt_cadastro, '%d/%m/%Y') AS dt_cadastro
       FROM estacionamento e
       JOIN usuario u ON u.fk_empresa = e.fk_empresa
      WHERE u.id_usuario = ?
        AND e.status_estacionamento = 'ativo'
      ORDER BY e.id_estacionamento`,
    [idUsuario]
  );

  return linhas;
}

module.exports = {
  buscarEmpresaPorCodigo,
  buscarEmpresaDoUsuario,
  cadastrar,
  listarPorUsuario
};