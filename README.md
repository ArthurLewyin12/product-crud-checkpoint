# Product CRUD: SQL & NoSQL Edition

This is my checkpoint for Working with Databases. It's one Express API that does the same Product CRUD twice: once on MongoDB with Mongoose, once on MySQL with mysql2.

Both sides have the same routes, the same validation and the same JSON responses. Only the database code changes. I organized it the way I organize my own backends: generic base classes, DTOs for the input, viewmodels for the output and one response format for everything.

## Run it

Node.js 20 or more, a MongoDB and a MySQL server are needed.

```bash
npm install
cp .env.example .env     # put your MySQL password in it
npm run db:init          # creates the MySQL database and the products table
npm start                # http://localhost:3000
npm test                 # unit tests with vitest (no database needed)
```

## Routes

The same 5 routes exist on both databases:

- MongoDB: `/mongo/products`
- MySQL: `/sql/products`

For each one:

- `POST /products`: create a product
- `GET /products`: all the products, newest first
- `GET /products/:id`: one product
- `PUT /products/:id`: update a product. Only the fields sent are changed, and at least one is needed
- `DELETE /products/:id`: delete a product. It answers with the deleted product

Body example:

```json
{ "name": "Mechanical keyboard", "price": 49.9, "category": "Tech", "inStock": true }
```

## The Product model

- `id`: generated (an ObjectId in MongoDB, an `AUTO_INCREMENT` in MySQL)
- `name`: string, required, 100 characters max
- `price`: number, required, 0 or more
- `category`: string, optional (`null` if not given), 50 characters max
- `inStock`: boolean, `true` by default
- `createdAt` and `updatedAt`: added by the database

MongoDB uses the Mongoose schema in `product.model.js`. MySQL uses the table in `database/schema.sql`:

```sql
CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  category VARCHAR(50) NULL DEFAULT NULL,
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT chk_products_price CHECK (price >= 0)
);
```

The price is a `DECIMAL` and not a `FLOAT`, so a price like 49.90 stays exact. The column is `in_stock` in snake_case, like the usual SQL style. The viewmodel gives it back as `inStock`.

## How it's organized

```
src/
  commons/
    controllers/base-crud.controller.js   generic controller (create, findAll, findOne, update, remove)
    services/base-crud.service.js         generic service, abstract
    dto/base.dto.js                       generic validation from a list of rules
    viewmodels/base.vm.js                 generic output (create, createArray)
    exceptions/http.exception.js          HttpException, BadRequest, NotFound, Conflict
    middlewares/error-handler.js          centralized errors
    utils/logger.js                       a logger with a context, like in NestJS
    utils/response.js                     the response envelope
  config/                                 app config, MongoDB and MySQL connections
  resources/product/
    NoSQLcontroller.js                    the MongoDB controller
    SQLcontroller.js                      the MySQL controller
    product-mongo.service.js              the queries with Mongoose
    product-sql.service.js                the queries with mysql2
    product.model.js                      the Mongoose schema
    product.rules.js                      the limits (name and category length)
    product.routes.js                     the 5 routes, for any controller
    dto/                                  CreateProductDto, UpdateProductDto
    viewmodels/product.vm.js              ProductVm
database/schema.sql                       the MySQL table
scripts/init-mysql.js                     creates the database and runs schema.sql
```

A request goes like this: route -> controller -> DTO (checks the body) -> service -> database -> viewmodel -> response.

## The generic classes

**BaseCrudService** has the whole CRUD logic: logs, the "not found" check, the error handling. It can't be used directly (`new.target` check). A child class only gives the database part:

- `parseId(id)`: checks the id. An ObjectId for MongoDB, a positive integer for MySQL
- `genericFindAll`, `genericFindOne`, `genericCreate`, `genericUpdate`, `genericDelete`
- `isUniqueViolation(error)`: code `11000` for MongoDB, `1062` (`ER_DUP_ENTRY`) for MySQL, to answer 409

If a child class forgets a method, it throws "ProductSqlService must implement genericFindOne()".

**BaseCrudController** takes a service, a viewmodel and 2 DTOs. So `NoSQLcontroller.js` and `SQLcontroller.js` only say which service they use. They share everything else, and that's why the 2 APIs answer the same way.

**BaseDto** reads the `rules` of the child class (type, required, max length, min...). `UpdateProductDto` extends `CreateProductDto` with `partial = true`, so every field becomes optional. The validation:

- returns all the errors at once, not only the first one
- refuses the unknown fields (`color is not allowed`), so nobody can send `_id` or `createdAt`
- trims the strings

**BaseVm** has `create()` and `createArray()`. `ProductVm` is where the 2 databases become the same: MongoDB gives `_id`, a number and a boolean, MySQL gives `id`, a `DECIMAL` as a string and `in_stock` as 0 or 1. The client always gets `id` as a string, `price` as a number and `inStock` as a boolean.

## SQL queries

All the queries use `pool.execute()` with `?` placeholders. The values are never put in the SQL string:

```js
pool.execute('SELECT * FROM products WHERE id = ?', [id]);
```

For the update, the `SET` part depends on the fields sent. The column names come from a fixed object (`COLUMNS`), and only the DTO fields can be in it, so a user can't put a column name in the query. The values still use `?`:

```js
// { price: 39.9, inStock: false } becomes:
// UPDATE products SET price = ?, in_stock = ? WHERE id = ?   [39.9, false, 1]
```

## Responses and errors

Every response has the same envelope:

```json
{ "error": false, "statusCode": 201, "message": "Product created", "data": { "id": "1", "name": "Mechanical keyboard", "price": 49.9, "category": "Tech", "inStock": true, "createdAt": "...", "updatedAt": "..." } }
```

```json
{ "error": true, "statusCode": 400, "message": "color is not allowed, name is required, price must be a number", "data": { "errors": ["color is not allowed", "name is required", "price must be a number"] } }
```

- `400`: invalid body, invalid JSON, invalid id, or an update without any field
- `404`: unknown product or unknown route
- `409`: unique value already used
- `500`: anything else. With `ENV=PROD` the message becomes "An internal error occurred", so no details from the database go to the client

Express 5 sends the errors of async functions to the error middleware by itself, so there is no try/catch or `catchAsync` in the controllers.

The logs have the time, the level and the class that wrote them. The 4xx are logged as `WARN` and the 5xx as `ERROR` with the stack. The `DEBUG` logs only show with `ENV=DEV`:

```
2026-12-10T16:10:36.985Z LOG   [ProductSqlService] Creation of a product
2026-12-10T16:10:37.001Z LOG   [ProductSqlService] product 1 created
2026-12-10T16:10:37.060Z LOG   [ProductSqlService] product 1 updated (price, category, inStock)
2026-12-10T16:10:37.097Z WARN  [ErrorHandler] GET /sql/products/1%20OR%201=1 → 400 Invalid product id: 1 OR 1=1
```

## MongoDB vs MySQL

- **Id**: MongoDB makes an ObjectId (`6b1ace...`), MySQL an auto-increment number. Both are sent as strings so the client doesn't care
- **Schema**: in MongoDB it's in the code (Mongoose). In MySQL it's in the database (`CREATE TABLE`), so it has to be created first with `npm run db:init`
- **Create**: `Product.create(data)` vs `INSERT INTO ... VALUES (?, ?, ?, ?)`, then a `SELECT` to get the row with its default values
- **Read**: `find().sort()` / `findById()` vs `SELECT ... ORDER BY` / `SELECT ... WHERE id = ?`
- **Update**: `findByIdAndUpdate(id, { $set: data }, { returnDocument: 'after', runValidators: true })` vs `UPDATE ... SET ... WHERE id = ?` then a `SELECT`
- **Delete**: `deleteOne({ _id })` vs `DELETE FROM products WHERE id = ?`
- **Dates**: MongoDB keeps the milliseconds, a MySQL `TIMESTAMP` keeps only the seconds

## What I tested

I did the same calls on both sides with curl:

- create 2 products, list them, get one, update the price and `inStock`, delete it, then get it again (404)
- a body with errors, a `PUT` with `{}`, an invalid id (`abc`)
- `GET /sql/products/1 OR 1=1`, refused with a 400 before any query

The responses are the same on both sides, only the id changes.

`npm test` runs 6 unit tests on the DTOs and on `ProductVm` (a MongoDB document and a MySQL row give the same result):

```
 Test Files  2 passed (2)
      Tests  6 passed (6)
```
