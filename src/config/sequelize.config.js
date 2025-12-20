'use strict';
const dotenv = require('dotenv');
dotenv.config({
  path: `.env.${process.env.NODE_ENV ?? 'development'}`
});
const config = require('.');

module.exports = {
  development: {
    username: config.DATABASE_USER,
    password: config.DATABASE_PASSWORD,
    database: config.DATABASE_NAME,
    host: config.DATABASE_HOST,
    dialect: 'postgres',
    logging: false
  },
  production: {
    username: config.DATABASE_USER,
    password: config.DATABASE_PASSWORD,
    database: config.DATABASE_NAME,
    host: config.DATABASE_HOST,
    dialect: 'postgres'
  }
};
