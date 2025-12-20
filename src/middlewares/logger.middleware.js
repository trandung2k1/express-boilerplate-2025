'use strict';
const loggerMiddleware = (req, res, next) => {
  // if (req.originalUrl.includes('favicon.ico')) {
  //   return res.status(StatusCodes.NO_CONTENT).end();
  // }
  if (
    req.originalUrl.includes('favicon.ico') ||
    req.originalUrl.startsWith('/docs') ||
    req.originalUrl.startsWith('/admin/queues')
  ) {
    // return res.status(StatusCodes.NO_CONTENT).end();
    return next();
  }
  const start = process.hrtime();
  res.on('finish', () => {
    const diff = process.hrtime(start);
    const timeTaken = diff[0] * 1e3 + diff[1] * 1e-6;
    console.log(`${req.method} ${req.originalUrl} - ${timeTaken.toFixed(3)} ms`);
  });
  next();
};

module.exports = loggerMiddleware;
