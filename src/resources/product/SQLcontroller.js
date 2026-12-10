const { BaseCrudController } = require('../../commons/controllers/base-crud.controller');
const { CreateProductDto } = require('./dto/create-product.dto');
const { UpdateProductDto } = require('./dto/update-product.dto');
const { ProductVm } = require('./viewmodels/product.vm');
const { ProductSqlService } = require('./product-sql.service');

class SQLController extends BaseCrudController {
  constructor() {
    super({
      service: new ProductSqlService(),
      viewmodel: ProductVm,
      createDto: CreateProductDto,
      updateDto: UpdateProductDto,
      label: 'Product',
    });
  }
}

module.exports = new SQLController();
