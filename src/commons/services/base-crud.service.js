const { HttpException, ConflictException, NotFoundException } = require('../exceptions/http.exception');
const { Logger } = require('../utils/logger');

class BaseCrudService {
  constructor(resourceName) {
    if (new.target === BaseCrudService) {
      throw new TypeError('BaseCrudService is abstract, extend it');
    }

    this.resourceName = resourceName;
    this.logger = new Logger(this.constructor.name);
  }

  async findAll() {
    this.logger.debug(`List of ${this.resourceName}s`);

    try {
      return await this.genericFindAll();
    } catch (error) {
      this.handleError(error, `Failed to list the ${this.resourceName}s`);
    }
  }

  async findOne(id) {
    this.logger.debug(`Search for ${this.resourceName} ${id}`);

    const parsedId = this.parseId(id);
    let item;

    try {
      item = await this.genericFindOne(parsedId);
    } catch (error) {
      this.handleError(error, `Failed to find the ${this.resourceName} ${id}`);
    }

    if (!item) {
      throw new NotFoundException(`No ${this.resourceName} found with id ${id}`);
    }

    return item;
  }

  async create(data) {
    this.logger.log(`Creation of a ${this.resourceName}`);

    try {
      const item = await this.genericCreate(data);
      this.logger.log(`${this.resourceName} ${this.idOf(item)} created`);
      return item;
    } catch (error) {
      this.handleError(error, `Failed to create the ${this.resourceName}`);
    }
  }

  async update(id, data) {
    this.logger.log(`Update of ${this.resourceName} ${id}`);

    await this.findOne(id);
    const fields = Object.keys(data);

    try {
      const item = await this.genericUpdate(this.parseId(id), { ...data });
      this.logger.log(`${this.resourceName} ${id} updated (${fields.join(', ')})`);
      return item;
    } catch (error) {
      this.handleError(error, `Failed to update the ${this.resourceName} ${id}`);
    }
  }

  async remove(id) {
    this.logger.log(`Deletion of ${this.resourceName} ${id}`);

    const item = await this.findOne(id);

    try {
      await this.genericDelete(this.parseId(id));
      this.logger.log(`${this.resourceName} ${id} deleted`);
      return item;
    } catch (error) {
      this.handleError(error, `Failed to delete the ${this.resourceName} ${id}`);
    }
  }

  handleError(error, message) {
    if (error instanceof HttpException) throw error;

    if (this.isUniqueViolation(error)) {
      this.logger.warn(`Unique constraint violated: ${error.message}`);
      throw new ConflictException('This value is already used by another record');
    }

    this.logger.error(`${message}: ${error.message}`, error.stack);
    throw new HttpException(message, 500);
  }

  parseId() {
    throw this.#notImplemented('parseId');
  }

  idOf(item) {
    return item.id;
  }

  isUniqueViolation() {
    return false;
  }

  genericFindAll() {
    throw this.#notImplemented('genericFindAll');
  }

  genericFindOne() {
    throw this.#notImplemented('genericFindOne');
  }

  genericCreate() {
    throw this.#notImplemented('genericCreate');
  }

  genericUpdate() {
    throw this.#notImplemented('genericUpdate');
  }

  genericDelete() {
    throw this.#notImplemented('genericDelete');
  }

  #notImplemented(method) {
    return new Error(`${this.constructor.name} must implement ${method}()`);
  }
}

module.exports = { BaseCrudService };
