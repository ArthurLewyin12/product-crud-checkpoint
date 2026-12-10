class HttpException extends Error {
  constructor(message, statusCode, data = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.data = data;
  }
}

class BadRequestException extends HttpException {
  constructor(message = 'Bad request', data) {
    super(message, 400, data);
  }
}

class NotFoundException extends HttpException {
  constructor(message = 'Not found') {
    super(message, 404);
  }
}

class ConflictException extends HttpException {
  constructor(message = 'Conflict') {
    super(message, 409);
  }
}

module.exports = { HttpException, BadRequestException, NotFoundException, ConflictException };
