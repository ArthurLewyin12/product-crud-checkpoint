const { BadRequestException } = require('../exceptions/http.exception');

const checks = {
  string: (value, rule, field) => {
    if (typeof value !== 'string') return `${field} must be a string`;
    if (rule.required && !value.trim()) return `${field} can't be empty`;
    if (rule.maxLength && value.trim().length > rule.maxLength) {
      return `${field} can't be longer than ${rule.maxLength} characters`;
    }
    return null;
  },
  number: (value, rule, field) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return `${field} must be a number`;
    if (rule.min !== undefined && value < rule.min) return `${field} must be at least ${rule.min}`;
    return null;
  },
  boolean: (value, rule, field) => (typeof value === 'boolean' ? null : `${field} must be true or false`),
};

class BaseDto {
  static rules = {};
  static partial = false;

  static from(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new BadRequestException('The body must be a JSON object');
    }

    const errors = [];
    const dto = new this();

    for (const field of Object.keys(body)) {
      if (!(field in this.rules)) errors.push(`${field} is not allowed`);
    }

    for (const [field, rule] of Object.entries(this.rules)) {
      const value = body[field];

      if (value === undefined || (value === null && rule.nullable)) {
        if (rule.required && !this.partial) errors.push(`${field} is required`);
        else if (value === null) dto[field] = null;
        continue;
      }

      const error = checks[rule.type](value, rule, field);
      if (error) errors.push(error);
      else dto[field] = typeof value === 'string' ? value.trim() : value;
    }

    if (errors.length) {
      throw new BadRequestException(errors.join(', '), { errors });
    }

    if (this.partial && !Object.keys(dto).length) {
      throw new BadRequestException('No field to update');
    }

    return dto;
  }
}

module.exports = { BaseDto };
