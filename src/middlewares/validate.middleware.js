'use strict';
const { StatusCodes } = require('http-status-codes');
const { ApiError } = require('../core/error.response');

const validateMiddleware = (schema) => async (req, res, next) => {
  try {
    const result = await schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    req.body = result;
    return next();
  } catch (error) {
    const errors = error.inner.map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return next(new ApiError(StatusCodes.UNPROCESSABLE_ENTITY, 'Dữ liệu không đúng định dạng', errors));
  }
};

module.exports = validateMiddleware;
