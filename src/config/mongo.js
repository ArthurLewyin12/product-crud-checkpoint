const mongoose = require('mongoose');
const { appConfig } = require('./app-config');
const { Logger } = require('../commons/utils/logger');

const logger = new Logger('MongoDB');

async function connectMongo() {
  await mongoose.connect(appConfig().mongo.uri);
  logger.log('Connected');
}

module.exports = { connectMongo };
