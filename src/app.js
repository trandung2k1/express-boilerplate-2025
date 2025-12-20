'use strict';
const path = require('path');
const http = require('http');
const express = require('express');
const i18nextMiddleware = require('i18next-http-middleware');
const i18next = require('i18next');
const Backend = require('i18next-fs-backend');
const swaggerUi = require('swagger-ui-express');
const config = require('./config');
const { routeNotFoundMiddleware, errorHandlingMiddleware } = require('./middlewares/handlerError.middleware');
const loggerMiddleware = require('./middlewares/logger.middleware');
const corsMiddleware = require('./middlewares/cors.middleware');
const helmetMiddleware = require('./middlewares/helmet.middleware');
const initQueues = require('./queues');
const openapiSpecification = require('./docs');
const initRoutes = require('./routes');
const SocketService = require('./sockets');

const app = express();
const startServer = () => {
  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));
  app.disable('x-powered-by');
  app.use(loggerMiddleware);
  app.use(corsMiddleware);
  app.use(helmetMiddleware);
  app.use(
    '/docs',
    swaggerUi.serve,
    swaggerUi.setup(openapiSpecification, {
      swaggerOptions: {
        persistAuthorization: true, // ✅ Giữ lại token khi reload trang
        withCredentials: true, // ✅ Cho phép gửi cookies/authorization header
      },
    }),
  );
  i18next
    .use(Backend) // Sử dụng file backend để load tệp JSON
    .use(i18nextMiddleware.LanguageDetector) // Tự động phát hiện ngôn ngữ
    .init({
      fallbackLng: 'vi', // Ngôn ngữ mặc định nếu không tìm thấy
      preload: ['en', 'vi'], // Load trước các ngôn ngữ cần thiết
      saveMissing: true, // Tự động thêm key còn thiếu vào file JSON
      // debug: true, // Hiển thị log trong quá trình phát triển (tắt khi deploy)
      backend: {
        loadPath: path.join(__dirname, 'locales/{{lng}}/{{ns}}.json'), // Đường dẫn tới tệp JSON
      },
      detection: {
        order: ['querystring', 'cookie', 'header'], // Thứ tự phát hiện ngôn ngữ
        caches: ['cookie'], // Lưu ngôn ngữ đã chọn vào cookie
      },
      interpolation: {
        escapeValue: false, // Không cần escape HTML vì đã sử dụng Express
      },
    });
  app.use(i18nextMiddleware.handle(i18next));
  initQueues(app);
  initRoutes(app);
  app.use(routeNotFoundMiddleware);
  app.use(errorHandlingMiddleware);
  const server = http.createServer(app);
  SocketService.getInstance(server);
  server.listen(config.PORT, () => {
    console.log(`Server listening on http://localhost:${config.PORT}`);
  });
};

module.exports = startServer;
