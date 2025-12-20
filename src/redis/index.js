'use strict';
const Redis = require('ioredis');

class RedisClient {
  constructor() {
    // private constructor, không cho phép tạo instance bằng new
  }

  static getInstance() {
    if (!RedisClient.instance) {
      RedisClient.instance = new Redis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT || 6379),
        retryStrategy: (times) => Math.min(times * 100, 3000)
      });
      // RedisClient.instance.on('connect', () => console.log('[Redis] ✅ Connected'));
      // RedisClient.instance.on('error', (err) => console.error('[Redis] ❌ Error', err));
    }

    return RedisClient.instance;
  }
}

module.exports = RedisClient;
