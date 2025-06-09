const mysql = require("mysql2/promise");
const logger = require("../logger");
require("dotenv").config({ path: "./config.env" });

// Configuración de conexión a la base de datos MySQL
const dbOnfinanceConfig = {
  host: process.env.DB_ONFINANCE_HOST,
  user: process.env.DB_ONFINANCE_USER,
  password: process.env.DB_ONFINANCE_PASSWORD,
  database: process.env.DB_ONFINANCE_DATABASE,
  port: process.env.DB_ONFINANCE_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10, // max idle connections, the default value is the same as `connectionLimit`
  idleTimeout: 60000, // idle connections timeout, in milliseconds, the default value 60000
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
};

const dbOnSalesConfig = {
  host: process.env.DB_ONSALES_HOST,
  user: process.env.DB_ONSALES_USER,
  password: process.env.DB_ONSALES_PASSWORD,
  database: process.env.DB_ONSALES_DATABASE,
  port: process.env.DB_ONSALES_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10, // max idle connections, the default value is the same as `connectionLimit`
  idleTimeout: 60000, // idle connections timeout, in milliseconds, the default value 60000
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
};

// Crear una conexión a la base de datos
const onfinancePool = mysql.createPool({
  ...dbOnfinanceConfig,
  connectTimeout: 10000, // 10 segundos
  acquireTimeout: 10000, // 10 segundos
});

const onsalesPool = mysql.createPool({
  ...dbOnfinanceConfig,
  connectTimeout: 10000, // 10 segundos
  acquireTimeout: 10000, // 10 segundos
});

module.exports = { onfinancePool, onsalesPool };
