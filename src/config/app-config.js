require('dotenv').config({ quiet: true });

function appConfig() {
  return {
    port: Number(process.env.PORT) || 3000,
    env: (process.env.ENV ?? 'DEV').toUpperCase(),
    mongo: {
      uri: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/products',
    },
    mysql: {
      host: process.env.MYSQL_HOST ?? '127.0.0.1',
      port: Number(process.env.MYSQL_PORT) || 3306,
      user: process.env.MYSQL_USER ?? 'root',
      password: process.env.MYSQL_PASSWORD ?? '',
      database: process.env.MYSQL_DATABASE ?? 'products',
    },
  };
}

module.exports = { appConfig };
