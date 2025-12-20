'use strict';
const { StatusCodes } = require('http-status-codes');
const { HttpNotFoundError } = require('../core/error.response');

const routeNotFoundMiddleware = (req, res, next) => {
  const error = new HttpNotFoundError(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// eslint-disable-next-line no-unused-vars
const errorHandlingMiddleware = (err, req, res, next) => {
  if (!err.statusCode) {
    err.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
  }

  const responseError = {
    statusCode: err.statusCode,
    message: err.message || 'Internal Server Error',
    stack: err.stack,
    errors: err?.errors,
    metadata: err?.metadata
  };

  // If mode production then delete stack trace
  if (process.env.NODE_ENV === 'production') {
    delete responseError.stack;
  }
  return res.status(responseError.statusCode).json(responseError);
};

module.exports = { routeNotFoundMiddleware, errorHandlingMiddleware };
