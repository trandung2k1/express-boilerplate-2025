'use strict';
const { createBullBoard } = require('@bull-board/api');
const { ExpressAdapter } = require('@bull-board/express');
const { BullMQAdapter } = require('@bull-board/api/bullMQAdapter');
const basicAuth = require('express-basic-auth');
const bcryptjs = require('bcryptjs');
const config = require('../config');
const userQueue = require('./user/user.queue');
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');
createBullBoard({
  queues: [new BullMQAdapter(userQueue)],
  serverAdapter: serverAdapter,
  options: {}
});

const initQueues = (app) => {
  // Chỉ admin mới vào được UI queue
  app.use(
    '/admin/queues',
    basicAuth({
      challenge: true,
      authorizer(username, password) {
        if (!username || !password) return false;
        const user = config.BULL_BOARD_USER;
        const pass = config.BULL_BOARD_PASSWORD;
        if (!user || !pass) return false;
        if (username === user) {
          const isCorrectPassword = bcryptjs.compareSync(password, pass);
          if (!isCorrectPassword) {
            return false;
          } else {
            return true;
          }
        } else {
          return false;
        }
      }
    }),
    serverAdapter.getRouter()
  );
};

module.exports = initQueues;
