const express = require("express");
const db = require("./db");
const bodyParser = require("body-parser");
const logger = require("./logger");
const jiraRoutes = require("./routes/jira");

require("dotenv").config({ path: "./config.env" });
db.startConnection();

const app = express();
const PORT = process.env.PORT || 3006;

// Middleware para parsear el cuerpo de las solicitudes
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Token fijo que usaremos para la autenticación
const FIXED_TOKEN = process.env.WEBHOOK_BEARER_TOKEN;

// Middleware para verificar el token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (token == null) return res.sendStatus(401); // Si no hay token, no autorizado

  if (token !== FIXED_TOKEN) return res.sendStatus(403); // Token no válido

  next(); // Token válido, proceder a la ruta protegida
};

//Routers
app.use("/jira",  jiraRoutes); // Mount the user routes at '/users'

app.get("*", (req, res) => {
  res.send("MTSolutions -onSales- Jira Webhook");
});

// Iniciar el servidor
app.listen(PORT, () => {
  logger.info("MT2005 - ONSALES - INTEGRACIÓN JIRA - SERVICIO REESTABLECIDO");
  logger.info(`Servidor funcionando en el puerto ${PORT}`);
});
