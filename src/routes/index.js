'use strict';
const authRoute = require('./auth.route');
const departmentRoute = require('./department.route');
const initRoutes = (app) => {
  app.use('/api/auth', authRoute);
  app.use('/api/departments', departmentRoute);
};

module.exports = initRoutes;
