const mongoose = require('mongoose');
const { ProductRules } = require('./product.rules');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: ProductRules.NAME_MAX_LENGTH },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, trim: true, maxlength: ProductRules.CATEGORY_MAX_LENGTH, default: null },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

const Product = mongoose.model('Product', productSchema);

module.exports = { Product };
