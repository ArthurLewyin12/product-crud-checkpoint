const { sendSuccess } = require('../utils/response');

class BaseCrudController {
  constructor({ service, viewmodel, createDto, updateDto, label }) {
    this.service = service;
    this.viewmodel = viewmodel;
    this.createDto = createDto;
    this.updateDto = updateDto;
    this.label = label;
  }

  create = async (req, res) => {
    const data = this.createDto.from(req.body);
    const item = await this.service.create(data);

    sendSuccess(res, this.viewmodel.create(item), {
      statusCode: 201,
      message: `${this.label} created`,
    });
  };

  findAll = async (req, res) => {
    const items = await this.service.findAll();

    sendSuccess(res, this.viewmodel.createArray(items));
  };

  findOne = async (req, res) => {
    const item = await this.service.findOne(req.params.id);

    sendSuccess(res, this.viewmodel.create(item));
  };

  update = async (req, res) => {
    const data = this.updateDto.from(req.body);
    const item = await this.service.update(req.params.id, data);

    sendSuccess(res, this.viewmodel.create(item), { message: `${this.label} updated` });
  };

  remove = async (req, res) => {
    const item = await this.service.remove(req.params.id);

    sendSuccess(res, this.viewmodel.create(item), { message: `${this.label} deleted` });
  };
}

module.exports = { BaseCrudController };
