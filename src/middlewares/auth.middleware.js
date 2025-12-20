'use strict';
const jwt = require('jsonwebtoken');
const { HttpUnAuthorizedError } = require('../core/error.response');
const RedisClient = require('../redis');
const config = require('../config');
const redisClient = RedisClient.getInstance();

const authMiddleware = async (req, res, next) => {
  const tokenString = req.headers.authorization;
  if (!tokenString) {
    return next(new HttpUnAuthorizedError('Authorization header missing'));
  } else {
    const tokenStringSplit = tokenString.split(' ');
    if (tokenStringSplit.length !== 2) {
      return next(new HttpUnAuthorizedError('Authorization header invalid'));
    }
    const accessToken = tokenString.split(' ')[1];
    if (!accessToken) {
      return next(new HttpUnAuthorizedError('Token missing'));
    }
    const checkInsideBlacklist = await redisClient.get('BLAT_' + accessToken);
    if (checkInsideBlacklist === accessToken) {
      return next(new HttpUnAuthorizedError('Token is black list'));
    }
    jwt.verify(accessToken, config.ACCESS_TOKEN_SECRET, async (error, decoded) => {
      if (error) {
        if (error.name === 'TokenExpiredError') {
          return next(new HttpUnAuthorizedError('Token expired'));
        } else if (error.name === 'JsonWebTokenError') {
          return next(new HttpUnAuthorizedError(error.message));
        } else {
          return next(new HttpUnAuthorizedError(error.message));
        }
      } else {
        const { id, isAdmin } = decoded;
        req.user = { id, isAdmin };
        return next();
      }
    });
  }
};

module.exports = authMiddleware;
