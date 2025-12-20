'use strict';
const { HttpForbiddenError } = require('../core/error.response');
const authMiddleware = require('./auth.middleware');

const adminMiddleware = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (req.user && req.user.isAdmin) {
      return next();
    } else {
      const error = new HttpForbiddenError("You're not allowed to do that!");
      return next(error);
    }
  });
};

module.exports = adminMiddleware;
