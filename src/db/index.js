const mysql = require("mysql2/promise");
const {onfinancePool, onsalesPool} = require("./config")
const logger = require("../logger");
require("dotenv").config({ path: "./config.env" });

async function startConnection() {
  try {
    const onfinanceConn = await onfinancePool.getConnection();
    const onsalesConn = await onsalesPool.getConnection();
    logger.info("Conexión establecida con la base de datos onFinance MySQL.");
    onfinancePool.releaseConnection(onfinanceConn);
    onsalesPool.releaseConnection(onsalesConn)
  } catch (error) {
    logger.error(`Error al conectar con la base de datos:${error}`);
  }
}


async function sampleQuery() {
  const response = { success: false, message: "" };  
  const params = {param1: "param_one", param2: "param_two"}
  // Consulta SQL para actualizar la base de datos
  logger.info("Iniciando actualización de ODC");
  const query = `SELECT NOW()`;
  const logQuery = `SELECT NOW()`;
  logger.info(`Ejecutando SQL UPDATE - ${logQuery}`);
  // Ejecutar la consulta
  try {
    const conn = await pool.getConnection();
    conn.query(query, [params.param1, params.param2]);
    logger.info("Base de datos actualizada correctamente");
    pool.releaseConnection(conn);
    response.success = true;
  } catch (error) {
    logger.error(`Error al actualizar la base de datos: ${error}`);
    response.message;
  }
  return response;
}



// Exportar la función dbUpdate para su uso en otros archivos
module.exports = {
  startConnection  
};
