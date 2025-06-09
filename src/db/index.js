const mysql = require("mysql2/promise");
const { onfinancePool, onsalesPool } = require("./config");
const { getOppHeader, getClientInfo, getCompanyInfo } = require("./jiraIntegrationSQL");
const logger = require("../logger");
require("dotenv").config({ path: "./config.env" });

async function startConnection() {
  try {
    const onfinanceConn = await onfinancePool.getConnection();
    const onsalesConn = await onsalesPool.getConnection();
    logger.info("Conexión establecida con la base de datos onFinance MySQL.");
    onfinancePool.releaseConnection(onfinanceConn);
    onsalesPool.releaseConnection(onsalesConn);
  } catch (error) {
    logger.error(`Error al conectar con la base de datos:${error}`);
  }
}
// Exportar la función dbUpdate para su uso en otros archivos
module.exports = {
  startConnection,
  getOppHeader,
  getClientInfo,
  getCompanyInfo
};
