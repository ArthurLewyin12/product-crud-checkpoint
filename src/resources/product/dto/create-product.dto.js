const { BaseDto } = require('../../../commons/dto/base.dto');
const { ProductRules } = require('../product.rules');

class CreateProductDto extends BaseDto {
  static rules = {
    name: { type: 'string', required: true, maxLength: ProductRules.NAME_MAX_LENGTH },
    price: { type: 'number', required: true, min: 0 },
    category: { type: 'string', nullable: true, maxLength: ProductRules.CATEGORY_MAX_LENGTH },
    inStock: { type: 'boolean' },
  };
}

module.exports = { CreateProductDto };
