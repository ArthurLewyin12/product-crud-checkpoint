const { appConfig } = require('../../config/app-config');

class Logger {
  constructor(context) {
    this.context = context;
  }

  log(message) {
    this.#write(console.log, 'LOG', message);
  }

  debug(message) {
    if (appConfig().env === 'DEV') {
      this.#write(console.debug, 'DEBUG', message);
    }
  }

  warn(message) {
    this.#write(console.warn, 'WARN', message);
  }

  error(message, stack) {
    this.#write(console.error, 'ERROR', message);
    if (stack) console.error(stack);
  }

  #write(output, level, message) {
    output(`${new Date().toISOString()} ${level.padEnd(5)} [${this.context}] ${message}`);
  }
}

module.exports = { Logger };
