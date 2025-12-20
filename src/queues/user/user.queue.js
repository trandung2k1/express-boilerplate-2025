'use strict';
const { Queue } = require('bullmq');
const config = require('../../config');

const userQueue = new Queue('user-queue', {
  connection: {
    host: '127.0.0.1',
    port: 6379
  },
  defaultJobOptions: {
    removeOnComplete: config.NODE_ENV === 'production',
    removeOnFail: false,
    attempts: 3
  }
});

module.exports = userQueue;
