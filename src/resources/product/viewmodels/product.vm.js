const { BaseVm } = require('../../../commons/viewmodels/base.vm');

// MongoDB and MySQL don't return the same shape (_id / id, in_stock as 0 or 1,
// DECIMAL as a string): the API always answers with this one.
class ProductVm extends BaseVm {
  constructor(data) {
    super();
    this.id = String(data._id ?? data.id);
    this.name = data.name;
    this.price = Number(data.price);
    this.category = data.category ?? null;
    this.inStock = Boolean(data.inStock ?? data.in_stock);
    this.createdAt = new Date(data.createdAt ?? data.created_at).toISOString();
    this.updatedAt = new Date(data.updatedAt ?? data.updated_at).toISOString();
  }
}

module.exports = { ProductVm };
