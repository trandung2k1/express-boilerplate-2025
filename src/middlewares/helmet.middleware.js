'use strict';
const helmet = require('helmet');
const helmetOptions = {
  hidePoweredBy: true,
  xssFilter: true,
  frameguard: true,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      fontSrc: ["'self'"],
      imgSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      frameSrc: ["'self'"],
    },
    reportOnly: true, // Set to 'true' to enable report-only mode
  },
};
const helmetMiddleware = helmet(helmetOptions);

module.exports = helmetMiddleware;
