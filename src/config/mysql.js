const mysql = require('mysql2/promise');
const { appConfig } = require('./app-config');
const { Logger } = require('../commons/utils/logger');

const logger = new Logger('MySQL');

const pool = mysql.createPool({
  ...appConfig().mysql,
  connectionLimit: 10,
  namedPlaceholders: false,
});

async function connectMysql() {
  await pool.query('SELECT 1');
  logger.log('Connected');
}

module.exports = { pool, connectMysql };
