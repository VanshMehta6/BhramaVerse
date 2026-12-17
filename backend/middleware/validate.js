const { validationResult } = require('express-validator');
const { AppError } = require('../utils/helpers');

module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  next(new AppError(errors[0].message, 400, errors));
};
