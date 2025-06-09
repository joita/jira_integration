const logger = require("../logger");
const { onfinancePool, onsalesPool } = require("./config");

const getOppHeader = async (deals_id) => {
  const response = { success: false, message: "", data: null };
  const query = `
    SELECT 
        dl.deals_id as deals_number,
        dl.deals_title,
        dl.ofcm001_codigo as client_code,
        stp.deal_steps_descr as deals_step_description,
        dl.ofxx004_id as company_id
    FROM
        tb_deals as dl
    LEFT JOIN
        tb_deal_steps stp ON dl.deal_steps_id = stp.deal_steps_id
    WHERE dl.deals_id = ?;  
  `;
  logger.info(`Ejecutando consulta SQL:${query} deals_id: ${deals_id}`);
  try {
    const conn = await onsalesPool.getConnection();
    const headerData = await conn.query(query, [deals_id]);
    logger.info("Base de datos consultada correctamente");
    response.data = headerData[0][0];
    response.success = true;
    if (!response.data) {
      response.success = false;
      response.message = "No existe una OPP asociada al ID indicado";
    }
    onsalesPool.releaseConnection(conn);
  } catch (error) {
    logger.error(`Error al consultar la base de datos: ${error}`);
    response.message;
  }
  return response;
};

const getClientInfo = async (client_code) => {
  const response = { success: false, message: "", data: null };
  const query = `
    SELECT
        ofcm001.codigo as codigo_cliente,
        ofcm001.nombre as nombre_cliente,
        ofxx002.nombre_esp,
        ofcm001.ciudad,   
        ofcm001.direccion,
        ofcm001.estado,
        ofcm001.telf_1,
        ofcm001.telf_2,
        concat(oftr001.nombre_1,' ',oftr001.apellido_1) as ejecutivo_interno,	
        ofcm010.nombre as politica_credito,    
        ofcm001.cta_ingresos,
        concat (ofgl004.codigo," => ", ofgl004.nombre) as cta_ingresos,
        concat (cta_xcobrar.codigo," => ", cta_xcobrar.nombre) as cta_xcobrar,    
        IF(ofcm001.clase = "V", "VIP", "Regular") as clase,
        ofcm001.email_contacto_adm,
        ofcm001.contacto_adm,
        CASE
            WHEN ofcm001.tipo_cliente = 'C' Then 'Comercial'
            WHEN ofcm001.tipo_cliente = 'I' Then 'Intercompañía'
            WHEN ofcm001.tipo_cliente = 'V' Then 'Canal de Venta'
            WHEN ofcm001.tipo_cliente = 'T' Then 'Trabajador'
            WHEN ofcm001.tipo_cliente = 'F' Then 'Fabricante'
        END    
        as tipo_cliente,
        ofcm001.email_contacto_compras,
        ofcm001.contacto_compras   
    FROM ofcm001
    LEFT JOIN 
        ofxx002 ON ofcm001.pais = ofxx002.iso
    LEFT JOIN
        oftr001 ON ofcm001.ejecutivo_interno = oftr001.id
    LEFT JOIN 
        ofcm010 ON ofcm001.politica_credito = ofcm010.id
    LEFT JOIN
        ofgl004 ON ofcm001.cta_ingresos = ofgl004.codigo
    LEFT JOIN
        ofgl004 as cta_xcobrar ON   ofcm001.cta_xcobrar = cta_xcobrar.codigo  
    WHERE ofcm001.codigo = ?;
  `;
  logger.info(`Ejecutando consulta SQL:${query} client_code: ${client_code}`);
  try {
    const conn = await onfinancePool.getConnection();
    const queryData = await conn.query(query, [client_code]);
    logger.info("Base de datos consultada correctamente");
    response.data = queryData[0][0];
    response.success = true;
    if (!response.data) {
      response.success = false;
      response.message = "No existe una Cliente asociado al código indicado";
    }
    onsalesPool.releaseConnection(conn);
  } catch (error) {
    logger.error(`Error al consultar la base de datos: ${error}`);
    response.message;
  }
  return response;
};

const getCompanyInfo = async (company_id) => {
  const response = { success: false, message: "", data: null };
  const query = `
    SELECT
       codigo, 
       nombre_corto
    FROM
        ofxx004   
    WHERE id = ?;  
  `;
  logger.info(`Ejecutando consulta SQL:${query} id: ${company_id}`);
  try {
    const conn = await onfinancePool.getConnection();
    const headerData = await conn.query(query, [company_id]);
    logger.info("Base de datos consultada correctamente");
    response.data = headerData[0][0];
    response.success = true;
    if (!response.data) {
      response.success = false;
      response.message = "No existe una OPP asociada al ID indicado";
    }
    onfinancePool.releaseConnection(conn);
  } catch (error) {
    logger.error(`Error al consultar la base de datos: ${error}`);
    response.message;
  }
  return response;
};

module.exports = { getOppHeader, getClientInfo, getCompanyInfo };
