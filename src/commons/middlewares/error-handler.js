const { HttpException, BadRequestException, NotFoundException } = require('../exceptions/http.exception');
const { appConfig } = require('../../config/app-config');
const { Logger } = require('../utils/logger');
const { sendError } = require('../utils/response');

const logger = new Logger('ErrorHandler');

function toHttpException(error) {
  if (error instanceof HttpException) return error;
  if (error.type === 'entity.parse.failed') return new BadRequestException('Invalid JSON body');
  if (error.type === 'entity.too.large') return new HttpException('Body too large', 413);

  return new HttpException(error.message || 'Error', 500);
}

function notFoundHandler(req, res, next) {
  next(new NotFoundException(`Cannot ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  const exception = toHttpException(error);
  const { statusCode } = exception;
  const route = `${req.method} ${req.originalUrl}`;

  if (statusCode >= 500) {
    logger.error(`${route} → ${error.message}`, error.stack);
  } else {
    logger.warn(`${route} → ${statusCode} ${exception.message}`);
  }

  const message =
    statusCode >= 500 && appConfig().env === 'PROD'
      ? 'An internal error occurred'
      : exception.message;

  sendError(res, statusCode, message, exception.data);
}

module.exports = { errorHandler, notFoundHandler };
