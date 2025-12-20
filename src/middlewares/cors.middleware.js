'use strict';
const cors = require('cors');
const whitelist = ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:4000'];
const corsOptions = {
  origin: (origin, callback) => {
    if (whitelist.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
};
const corsMiddleware = cors(corsOptions);

module.exports = corsMiddleware;
