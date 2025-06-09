const axios = require("axios");
const logger = require("../logger");
require("dotenv").config({ path: "./config.env" });

const adfFromText = (text) => {
  return {
    type: "doc",
    version: 1,
    content: [
      {
        type: "paragraph",
        content: text.split("\n").map((line) => ({
          type: "text",
          text: line,
        })),
      },
    ],
  };
};

const sendToJira = async (
  summary,
  descriptionText,
  issueType = "Oportunidad"
) => {
  const result = { success: false, data: null, message: "" };
  const url = `${process.env.JIRA_BASE_URL}/rest/api/3/issue`;
  const payload = {
    fields: {
      project: {
        key: process.env.JIRA_PROJECT_KEY,
      },
      summary: summary,
      issuetype: {
        name: issueType,
      },
      description: adfFromText(descriptionText),
    },
  };

  const authString = `${process.env.JIRA_EMAIL}:${process.env.JIRA_API_TOKEN}`;
  const encodedAuth = Buffer.from(authString).toString("base64");
  try {
    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Basic ${encodedAuth}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    logger.info("Jira issue created:", response.data.key);
    result.success = true;
    result.data = response.data;
    result.message = "Jira Issue created successfully"
  } catch (error) {
    const errorMessage =
      error.response?.status || error.response?.data || error.stack || error;
    result.message = errorMessage;
    logger.error("Error al solicitar envío a JIRA", error);
    throw new Error("Jira API error");
  }
  return result;
};

module.exports = { sendToJira };
