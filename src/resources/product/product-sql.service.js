const { BaseCrudService } = require('../../commons/services/base-crud.service');
const { BadRequestException } = require('../../commons/exceptions/http.exception');
const { pool } = require('../../config/mysql');

const ER_DUP_ENTRY = 1062;

// API field -> SQL column. Only these names are ever put in a query:
// the values always go through "?" placeholders.
const COLUMNS = Object.freeze({
  name: 'name',
  price: 'price',
  category: 'category',
  inStock: 'in_stock',
});

class ProductSqlService extends BaseCrudService {
  constructor() {
    super('product');
  }

  parseId(id) {
    const parsed = Number(id);

    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new BadRequestException(`Invalid product id: ${id}`);
    }
    return parsed;
  }

  isUniqueViolation(error) {
    return error.errno === ER_DUP_ENTRY;
  }

  async genericFindAll() {
    const [rows] = await pool.execute('SELECT * FROM products ORDER BY created_at DESC, id DESC');
    return rows;
  }

  async genericFindOne(id) {
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    return rows[0] ?? null;
  }

  async genericCreate(data) {
    const [result] = await pool.execute(
      'INSERT INTO products (name, price, category, in_stock) VALUES (?, ?, ?, ?)',
      [data.name, data.price, data.category ?? null, data.inStock ?? true],
    );
    return this.genericFindOne(result.insertId);
  }

  async genericUpdate(id, data) {
    const fields = Object.keys(data);
    const assignments = fields.map((field) => `${COLUMNS[field]} = ?`).join(', ');

    await pool.execute(`UPDATE products SET ${assignments} WHERE id = ?`, [
      ...fields.map((field) => data[field]),
      id,
    ]);
    return this.genericFindOne(id);
  }

  async genericDelete(id) {
    await pool.execute('DELETE FROM products WHERE id = ?', [id]);
  }
}

module.exports = { ProductSqlService };
