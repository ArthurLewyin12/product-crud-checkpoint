const { BaseCrudController } = require('../../commons/controllers/base-crud.controller');
const { CreateProductDto } = require('./dto/create-product.dto');
const { UpdateProductDto } = require('./dto/update-product.dto');
const { ProductVm } = require('./viewmodels/product.vm');
const { ProductMongoService } = require('./product-mongo.service');

class NoSQLController extends BaseCrudController {
  constructor() {
    super({
      service: new ProductMongoService(),
      viewmodel: ProductVm,
      createDto: CreateProductDto,
      updateDto: UpdateProductDto,
      label: 'Product',
    });
  }
}

module.exports = new NoSQLController();
