const express = require('express')
const mysql_v2 = require('mysql2/promise');
const Buffer = require('buffer').Buffer;
var cors = require('cors');
const axios = require('axios');
const app = express()
const port = 8000
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let connection_onsales;
let connection_onfinance;
(async () => {
  try {
    connection_onsales = await mysql_v2.createConnection({
      host: '64.225.13.28',
      user: 'devUserOnsales',
      password: 'onsales123',
      database: 'onsales20'
    });
    connection_onfinance = await mysql_v2.createConnection({
      host: '64.225.13.28',
      user: 'devUserOnfinance',
      password: 'onfinance123',
      database: 'onfinance30'
    });
    console.log('Connected to MySQL with mysql2/promise');
  } catch (err) {
    console.error('Error connecting to MySQL:', err.message);
  }
})();

app.use(cors({origin: 'http://localhost:3000'}));


const JIRA_EMAIL       = "alejandro.garcia@mtsolutions.com"
const JIRA_API_TOKEN   = "ATATT3xFfGF0dYsrf5ZVTKug9dybWQ0AXlip7r0vUzCZDSCf-KHALDh-FjZXOrupZY2tn6uOvjTFkNv5RWjo7A7RgnTqEgeF36mtlAtOjvFpJpymQBCBQ8XwPoc4weRkeI2GIJc1rt2OVr5VASQkidJAJEbskq43R9kks0_fFqL7FIms3s3f9HY=929FE532"
const JIRA_BASE_URL    = "https://mtsolutionsgroup.atlassian.net"
const JIRA_PROJECT_KEY = "SOP"



function adfFromText(text) {
  return {
      type: "doc",
      version: 1,
      content: [
          {
              type: "paragraph",
              content: text.split('\n').map(line => ({
                  type: "text",
                  text: line
              }))
          }
      ]
  };
}

async function sendToJira(summary, descriptionText, issueType = "Oportunidad") {
  const result = {success: false, data: null, message: ""}
  const url = `${JIRA_BASE_URL}/rest/api/3/issue`;
  const payload = {
      fields: {
          project: {
              key: JIRA_PROJECT_KEY
          },
          summary: summary,
          issuetype: {
              name: issueType
          },
          description: adfFromText(descriptionText)
      }
  };

  const authString = `${JIRA_EMAIL}:${JIRA_API_TOKEN}`;
  const encodedAuth = Buffer.from(authString).toString('base64');

  try {
      const response = await axios.post(url, payload, {
          headers: {
              'Authorization': `Basic ${encodedAuth}`,
              'Accept': 'application/json',
              'Content-Type': 'application/json'
          }
      });

      console.log("Jira issue created:", response.data.key);
      result.success = true
      result.data = response.data
  } catch (error) {
      const errorMessage = error.response?.status || error.response?.data
      result.message = errorMessage
      console.error("Error:", error.response?.status, error.response?.data);
      throw new Error("Jira API error");
      
  }
  return result
}

app.get('/jira', async (req, res) => {
  const summary = "Jose Ittai - Nueva Oportunidad de Venta";
  const descriptionText = "Descripción de la oportunidad de venta.\nDetalles adicionales aquí.";

  try {
      await sendToJira(summary, descriptionText);
      res.status(200).send("Jira issue created successfully");
  } catch (error) {
      res.status(500).send("Error creating Jira issue: " + error.message);
  }
});


app.get('/jira/:id', async (req, res) => {
  const id = req.params.id;

  const [row] = await connection_onsales.execute('select * from tb_deals d inner join tb_deal_steps ds on ds.deal_steps_id  = d.deal_steps_id where d.deals_id = ?', [id]);

  const summary = `${row[0].deals_id} - ${row[0].deals_title}`;
  const descriptionText = `Descripción de la oportunidad de venta: ${row[0].deals_title}\nFecha comprometida: ${row[0].deal_expected_close}\nEtapa de venta: ${row[0].deal_steps_descr}\nPaís : ${row[0].pais}`;
  

  try {
      await sendToJira(summary, descriptionText);
      res.status(200).send("Jira issue created successfully");
  } catch (error) {
      res.status(500).send("Error creating Jira issue: " + error.message);
  }
});


app.post('/jiraDeal', async (req, res) => {
  const {id} = req.body;

  const [row] = await connection_onsales.execute('select * from tb_deals d inner join tb_deal_steps ds on ds.deal_steps_id  = d.deal_steps_id where d.deals_id = ?', [id]);

  const summary = `${row[0].deals_id} - ${row[0].deals_title}`;
  const descriptionText = `Descripción de la oportunidad de venta: ${row[0].deals_title}\nFecha comprometida: ${row[0].deal_expected_close}\nEtapa de venta: ${row[0].deal_steps_descr}\nPaís : ${row[0].pais}`;
  

  try {
      const response = await sendToJira(summary, descriptionText);
      res.status(200).send(response);
  } catch (error) {
      res.status(500).send("Error creating Jira issue: " + error.message);
  }
});


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})