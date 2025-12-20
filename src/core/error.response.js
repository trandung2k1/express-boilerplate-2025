'use strict';
const { StatusCodes } = require('http-status-codes');

class ApiError extends Error {
  constructor(statusCode, message, errors = [], metadata = null) {
    super(message);
    this.statusCode = statusCode;
    this.metadata = metadata;
    if (Array.isArray(errors) && errors.length > 0) {
      this.errors = errors;
    }
    if (process.env.NODE_ENV !== 'production' && Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

class HttpBadRequestError extends ApiError {
  constructor(message, errors = []) {
    super(StatusCodes.BAD_REQUEST, message, errors);
  }
}

class HttpInternalServerError extends ApiError {
  constructor(message, errors = []) {
    super(StatusCodes.INTERNAL_SERVER_ERROR, message, errors);
  }
}

class HttpUnAuthorizedError extends ApiError {
  constructor(message) {
    super(StatusCodes.UNAUTHORIZED, message);
  }
}

class HttpNotFoundError extends ApiError {
  constructor(message) {
    super(StatusCodes.NOT_FOUND, message);
  }
}

class HttpConflictError extends ApiError {
  constructor(message) {
    super(StatusCodes.CONFLICT, message);
  }
}

class HttpForbiddenError extends ApiError {
  constructor(message) {
    super(StatusCodes.FORBIDDEN, message);
  }
}

module.exports = {
  ApiError,
  HttpBadRequestError,
  HttpInternalServerError,
  HttpUnAuthorizedError,
  HttpNotFoundError,
  HttpConflictError,
  HttpForbiddenError
};
