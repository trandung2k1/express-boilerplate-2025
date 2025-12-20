'use strict';
const { StatusCodes } = require('http-status-codes');

class SuccessResponse {
  constructor(statusCode, message, metadata = {}) {
    this.message = message;
    this.statusCode = statusCode;
    this.metadata = metadata;
  }

  send(res) {
    return res.status(this.statusCode).json(this);
  }
}

class ResponseOK extends SuccessResponse {
  constructor(message, metadata) {
    super(StatusCodes.OK, message, metadata);
  }
}

class ResponseCREATED extends SuccessResponse {
  constructor(message, metadata) {
    super(StatusCodes.CREATED, message, metadata);
  }
}

module.exports = { ResponseOK, ResponseCREATED };
