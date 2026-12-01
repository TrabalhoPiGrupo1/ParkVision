const db = require("../config/database");

async function evolucaoOciosidade(idEstacionamento) {
  const [linhas] = await db.execute(
    `SELECT 
        FLOOR(DATEDIFF(CURDATE(), DATE(sm.dt_hora_leitura)) / 7) AS semana,
        WEEKDAY(sm.dt_hora_leitura) AS dia,
        ROUND(100 * AVG(sm.leitura_sensor = 0), 1) AS ociosidade_pct
     FROM sensor_medida sm
     JOIN vaga v ON v.id_vaga = sm.fk_vaga
     WHERE v.fk_estacionamento = ?
       AND sm.dt_hora_leitura >= DATE_SUB(CURDATE(), INTERVAL 27 DAY)
       AND sm.dt_hora_leitura <= NOW()
     GROUP BY semana, dia
     ORDER BY semana, dia`,
    [idEstacionamento]
  );

  return linhas;
}

async function ociosidadePorHorario(idEstacionamento) {
  const [linhas] = await db.execute(
    `SELECT 
        HOUR(sm.dt_hora_leitura) AS hora,
        ROUND(100 * AVG(sm.leitura_sensor = 0), 1) AS ociosidade_pct
     FROM sensor_medida sm
     JOIN vaga v ON v.id_vaga = sm.fk_vaga
     WHERE v.fk_estacionamento = ?
     GROUP BY HOUR(sm.dt_hora_leitura)
     ORDER BY hora`,
    [idEstacionamento]
  );

  return linhas;
}

async function maiorOciosidade(idEstacionamento) {
  const [linhas] = await db.execute(
    `SELECT 
        HOUR(sm.dt_hora_leitura) AS hora,
        ROUND(100 * AVG(sm.leitura_sensor = 0), 1) AS ociosidade_pct
     FROM sensor_medida sm
     JOIN vaga v ON v.id_vaga = sm.fk_vaga
     WHERE v.fk_estacionamento = ?
     GROUP BY HOUR(sm.dt_hora_leitura)
     ORDER BY ociosidade_pct DESC
     LIMIT 1`,
    [idEstacionamento]
  );

  return linhas;
}

module.exports = {
  evolucaoOciosidade,
  ociosidadePorHorario,
  maiorOciosidade
};