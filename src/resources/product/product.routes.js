const { Router } = require('express');

function productRouter(controller) {
  const router = Router();

  router.route('/').post(controller.create).get(controller.findAll);
  router.route('/:id').get(controller.findOne).put(controller.update).delete(controller.remove);

  return router;
}

module.exports = { productRouter };
