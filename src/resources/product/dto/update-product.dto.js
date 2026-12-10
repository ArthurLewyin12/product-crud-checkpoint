const { CreateProductDto } = require('./create-product.dto');

class UpdateProductDto extends CreateProductDto {
  static partial = true;
}

module.exports = { UpdateProductDto };
