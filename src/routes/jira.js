const express = require("express");
const { sendToJira } = require("../utils");
const router = express.Router();

router.get("/", (req, res) => {
  res.send("Jira endpoint");
});

router.get("/:id", (req, res) => {
  res.send(`User ID: ${req.params.id}`);
});

router.post("/test/jiraIssueFromOpp", async (req, res) => {
  const summary = "onSales - Nueva Oportunidad";
  const descriptionText =
    "Descripción de la oportunidad de venta.\nDetalles adicionales aquí.";
  try {
    await sendToJira(summary, descriptionText);
    res.status(200).send("Jira issue created successfully");
  } catch (error) {
    res.status(500).send("Error creating Jira issue: " + error.message);
  }
});

module.exports = router;
