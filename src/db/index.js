'use strict';
const { Sequelize } = require('sequelize');
const config = require('../config');

const sequelize = new Sequelize(config.DATABASE_NAME, config.DATABASE_USER, config.DATABASE_PASSWORD, {
  host: config.DATABASE_HOST,
  dialect: 'postgres',
  port: config.DATABASE_PORT,

  // 🔹 Không tự động alter hay force khi sync
  sync: {
    alter: true,
    force: true
  },

  // 🔹 PostgreSQL options
  dialectOptions: {
    timezone: '+07:00',
    useUTC: false // quan trọng: không dùng UTC khi read
  },

  timezone: '+07:00', // vẫn OK nếu bạn muốn lưu giờ VN, nhưng khuyên lưu UTC

  // 🔹 Connection pool tuning
  pool: {
    max: 15,
    min: 2,
    acquire: 30000,
    idle: 10000,
    evict: 15000
  },

  define: {
    timestamps: true,
    paranoid: true, // soft delete
    underscored: false,
    freezeTableName: false // để Sequelize auto pluralize chuẩn kiểu Postgres
  },

  benchmark: true,
  logging: (msg, timing) => {
    if (timing) {
      console.log(`⏱ ${timing}ms | ${msg}`);
    }
  },

  retry: {
    max: 3
  }
});

module.exports = sequelize;
