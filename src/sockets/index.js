'use strict';
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { instrument, RedisStore } = require('@socket.io/admin-ui');
const config = require('../config');
const { HttpUnAuthorizedError } = require('../core/error.response');
const RedisClient = require('../redis');
const { createAdapter } = require('@socket.io/redis-adapter');
const pubClient = RedisClient.getInstance();
const subClient = pubClient.duplicate();
class SocketService {
  static instance = null; // giữ singleton
  io = null; // socket server
  userConnections = new Map(); // userId -> socketId

  constructor(server) {
    if (!server) {
      throw new Error('Socket server instance is required for initialization.');
    }

    this.io = new Server(server, {
      cors: {
        origin: [config.SOCKET_CORS_ORIGIN, 'https://admin.socket.io'],
        methods: ['GET', 'POST'],
        credentials: true,
        allowedHeaders: ['Authorization'],
        exposedHeaders: ['Authorization']
      },
      pingInterval: 25000,
      pingTimeout: 60000,
      connectionStateRecovery: {
        maxDisconnectionDuration: 2 * 60 * 1000,
        skipMiddlewares: true
      },
      serveClient: true,
      transports: ['polling', 'websocket', 'webtransport'],
      maxHttpBufferSize: 1e7,
      cookie: true,
      httpCompression: {
        threshold: 2048, // defaults to 1024
        chunkSize: 8 * 1024, // defaults to 16 * 1024
        windowBits: 14, // defaults to 15
        memLevel: 7 // defaults to 8
      },
      adapter: createAdapter(pubClient, subClient)
    });

    this.registerMiddlewares();
    this.registerEvents();

    const adminNamespace = this.io.of('/admin');
    adminNamespace.on('connection', (socket) => {
      console.log('Socket admin id connected: ', socket.id);
      socket.on('disconnect', () => {
        console.log('Socket admin id disconnected: ', socket.id);
      });
    });
    instrument(this.io, {
      namespaceName: '/admin',
      mode: config.NODE_ENV,
      auth: {
        type: 'basic',
        username: config.SOCKET_ADMIN_USERNAME,
        password: config.SOCKET_ADMIN_PASSWORD
      },
      store: new RedisStore(pubClient)
    });
  }

  // Singleton getter
  static getInstance(server = null) {
    if (!SocketService.instance) {
      if (!server) throw new Error('Server required for first initialization.');
      SocketService.instance = new SocketService(server);
    }
    return SocketService.instance;
  }

  // ─────────────────────────────────────────────
  // Middleware: JWT authentication
  // ─────────────────────────────────────────────
  registerMiddlewares() {
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.headers['authorization'];
        if (token) {
          jwt.verify(token, config.ACCESS_TOKEN_SECRET, (error, decoded) => {
            if (error) {
              if (error.name === 'TokenExpiredError') {
                return next(new HttpUnAuthorizedError('Token expired'));
              } else {
                return next(new HttpUnAuthorizedError('Token is not valid!'));
              }
            }
            const { id } = decoded;
            if (!id) {
              return next(new HttpUnAuthorizedError('Token payload invalid!'));
            }
            socket.userId = id;
            return next();
          });
        } else {
          return next(new HttpUnAuthorizedError("You're not authenticated"));
        }
      } catch (err) {
        if (err instanceof Error) return next(new HttpUnAuthorizedError(err.message));
      }
    });
  }

  // ─────────────────────────────────────────────
  // Sự kiện connection
  // ─────────────────────────────────────────────
  registerEvents() {
    this.io.on('connection', (socket) => {
      const userId = socket.userId;
      if (!userId) {
        console.error('User id is required for connection');
        socket.disconnect();
        return;
      }
      console.log(`Socket connected: ${socket.id}`);
      if (this.userConnections.has(userId)) {
        console.log(`User reconnected: ${userId}`);
      } else {
        console.log(`User connection: ${userId}`);
      }
      // save userId -> socket.id
      this.userConnections.set(userId, socket.id);
      socket.conn.once('upgrade', () => {
        console.log('Transport upgraded to', socket.conn.transport.name);
      });
      socket.on('disconnect', () => {
        console.log(`Disconnected: ${socket.id}`);
        this.userConnections.delete(userId);
      });
    });
  }

  // ─────────────────────────────────────────────
  // Emit đến toàn bộ client
  // ─────────────────────────────────────────────
  emitAll(event, data) {
    this.io.emit(event, data);
  }

  // ─────────────────────────────────────────────
  // Emit đúng user theo userId
  // ─────────────────────────────────────────────
  emitToUser(userId, event, data) {
    const socketId = this.userConnections.get(userId);
    if (socketId) {
      this.io.to(socketId).emit(event, data);
      return true;
    }
    return false;
  }

  // ─────────────────────────────────────────────
  // Lấy socket.io instance
  // ─────────────────────────────────────────────
  getIO() {
    return this.io;
  }
}

module.exports = SocketService;
