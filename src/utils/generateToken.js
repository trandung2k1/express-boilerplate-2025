'use strict';
const jwt = require('jsonwebtoken');
const config = require('../config');

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id.toString(),
      isAdmin: user.isAdmin
    },
    config.ACCESS_TOKEN_SECRET.toString(),
    {
      expiresIn: '5h',
      algorithm: 'HS256',
      issuer: 'dungtv'
    }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign({ id: user.id }, config.REFRESH_TOKEN_SECRET.toString(), {
    expiresIn: '2d',
    issuer: 'dungtv'
  });
};

// const generateLogoutToken = (user) => {
//   return jwt.sign({ id: user.id }, config.LOGOUT_TOKEN_SECRET.toString(), { issuer: 'dungtv' });
// };

module.exports = { generateAccessToken, generateRefreshToken };
