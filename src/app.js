const express = require('express');
const { productRouter } = require('./resources/product/product.routes');
const noSqlController = require('./resources/product/NoSQLcontroller');
const sqlController = require('./resources/product/SQLcontroller');
const { errorHandler, notFoundHandler } = require('./commons/middlewares/error-handler');

const app = express();

app.use(express.json({ limit: '10kb' }));

app.use('/mongo/products', productRouter(noSqlController));
app.use('/sql/products', productRouter(sqlController));

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
