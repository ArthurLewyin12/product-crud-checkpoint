const { isValidObjectId } = require('mongoose');
const { BaseCrudService } = require('../../commons/services/base-crud.service');
const { BadRequestException } = require('../../commons/exceptions/http.exception');
const { Product } = require('./product.model');

const DUPLICATE_KEY = 11000;

class ProductMongoService extends BaseCrudService {
  constructor() {
    super('product');
  }

  parseId(id) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Invalid product id: ${id}`);
    }
    return id;
  }

  idOf(product) {
    return product._id;
  }

  isUniqueViolation(error) {
    return error.code === DUPLICATE_KEY;
  }

  genericFindAll() {
    return Product.find().sort({ createdAt: -1 }).lean();
  }

  genericFindOne(id) {
    return Product.findById(id).lean();
  }

  async genericCreate(data) {
    const product = await Product.create(data);
    return product.toObject();
  }

  genericUpdate(id, data) {
    return Product.findByIdAndUpdate(
      id,
      { $set: data },
      { returnDocument: 'after', runValidators: true },
    ).lean();
  }

  genericDelete(id) {
    return Product.deleteOne({ _id: id });
  }
}

module.exports = { ProductMongoService };
