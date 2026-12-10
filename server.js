const app = require('./src/app');
const { appConfig } = require('./src/config/app-config');
const { connectMongo } = require('./src/config/mongo');
const { connectMysql } = require('./src/config/mysql');
const { Logger } = require('./src/commons/utils/logger');

const logger = new Logger('Bootstrap');

async function bootstrap() {
  const config = appConfig();

  await Promise.all([connectMongo(), connectMysql()]);

  app.listen(config.port, () => {
    logger.log(`Server running on http://localhost:${config.port} - ${config.env}`);
  });
}

bootstrap().catch((error) => {
  logger.error(`Could not start: ${error.message}`, error.stack);
  process.exit(1);
});
