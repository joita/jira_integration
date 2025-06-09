const express = require("express");
const logger = require("../logger");
const { getOppHeader, getClientInfo, getCompanyInfo } = require("../db");
const { sendToJira } = require("../utils");

const router = express.Router();

router.get("/", (req, res) => {
  res.send("Jira endpoint");
});

router.get("/descriptionText/:id", async (req, res) => {
  try {
    const deals_id = req.params.id;
    const getHeaderProcess = await getOppHeader(deals_id);
    if (!getHeaderProcess.success) {
      return res.status(400).send(getHeaderProcess);
    }
    const oppHeader = getHeaderProcess.data;
    const client_code = oppHeader.client_code;
    const company_id = oppHeader.company_id;
    const getClientProcess = await getClientInfo(client_code);
    if (!getClientProcess.success) {
      return res.status(400).send(getClientProcess);
    }
    const clientDetails = getClientProcess.data;
    const getCompanyInfoProcess = await getCompanyInfo(company_id);
    if (!getCompanyInfoProcess.success) {
      return res.status(400).send(getCompanyInfoProcess);
    }
    const companyDetails = getCompanyInfoProcess.data;
    const oppDetails = oppHeader;
    oppHeader.client = clientDetails;
    oppHeader.company = companyDetails;
    res.send(oppDetails);
  } catch (error) {
    res.status(500).send("Error creating Jira issue: " + error.message);
  }
});

router.post("/createIssue", async (req, res) => {
  try {
    const deals_id = req.body.id;
    const getHeaderProcess = await getOppHeader(deals_id);
    if (!getHeaderProcess.success) {
      return res.status(400).send(getHeaderProcess);
    }
    const oppHeader = getHeaderProcess.data;
    const client_code = oppHeader.client_code;
    const company_id = oppHeader.company_id;
    const getClientProcess = await getClientInfo(client_code);
    if (!getClientProcess.success) {
      return res.status(400).send(getClientProcess);
    }
    const clientDetails = getClientProcess.data;
    const getCompanyInfoProcess = await getCompanyInfo(company_id);
    if (!getCompanyInfoProcess.success) {
      return res.status(400).send(getCompanyInfoProcess);
    }
    const companyDetails = getCompanyInfoProcess.data;
    const oppDetails = oppHeader;
    oppHeader.client = clientDetails;
    oppHeader.company = companyDetails;
    //Envío a Jira
    const summary = "Nueva oportunidad desde onSales";
    const descriptionText = JSON.stringify(oppDetails);
    const sendToJiraProcess = await sendToJira(summary, descriptionText);
    if (!getCompanyInfoProcess.success) {
      return res.status(500).send(sendToJiraProcess);
    }
    res.status(200).send(sendToJiraProcess);
  } catch (error) {
    res.status(500).send("Error creating Jira issue: " + error.message);
  }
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
