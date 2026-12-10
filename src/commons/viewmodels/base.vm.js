const { NotFoundException } = require('../exceptions/http.exception');

class BaseVm {
  static create(data) {
    if (!data) {
      throw new NotFoundException('Data not found');
    }
    return new this(data);
  }

  static createArray(dataArray) {
    return dataArray.map((data) => new this(data));
  }
}

module.exports = { BaseVm };
