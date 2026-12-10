const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const { appConfig } = require('../src/config/app-config');

async function initMysql() {
  const { database, ...connection } = appConfig().mysql;
  const schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');

  const db = await mysql.createConnection({ ...connection, multipleStatements: true });

  try {
    await db.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
    await db.query(`USE \`${database}\``);
    await db.query(schema);
    console.log(`Database "${database}" is ready`);
  } finally {
    await db.end();
  }
}

initMysql().catch((error) => {
  console.error('Could not init the database:', error.message);
  process.exit(1);
});
