'use strict';
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  failOnErrors: true,
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Express boilerplate 2025 API',
      version: '1.0.0',
      description: 'RESTful API documentation for the Express boilerplate 2025. Includes authentication.',
      license: {
        name: 'Licensed Under MIT',
        url: 'https://spdx.org/licenses/MIT.html'
      }
    },
    servers: [{ url: 'http://127.0.0.1:3000', description: 'Local Server' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT access token to authorize requests'
        }
      },
      schemas: {
        // 📌 Định nghĩa model (DTO / Entity)
        SignInDto: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              format: 'email',
              type: 'string',
              description: 'Email account',
              example: 'tranvandungksnb00@gmail.com'
            },
            password: {
              type: 'string',
              description: 'Password account',
              example: 'Tranvandung2001@',
              pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'
            }
          }
        },
        UserResult: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', example: 'b5a1f1a2-3c2f-4e2b-9c9a-123456789abc' },
            fullName: { type: 'string', example: 'Tran Dung' },
            email: { type: 'string', example: 'dung@example.com' },
            isAdmin: { type: 'boolean', example: false },
            isBlocked: { type: 'boolean', example: false },
            avatar: {
              type: 'string',
              example: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7gTERsv3nO-4I-R9C00Uor_m_nmxT0sE9Cg&s'
            }
          }
        },
        SignUpSuccessResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Đăng ký thành công' },
            statusCode: { type: 'integer', example: 200 },
            metadata: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid', example: 'b5a1f1a2-3c2f-4e2b-9c9a-123456789abc' },
                fullName: { type: 'string', example: 'Tran Dung' },
                email: { type: 'string', example: 'dung@example.com' },
                isAdmin: { type: 'boolean', example: false },
                isBlocked: { type: 'boolean', example: false },
                avatar: {
                  type: 'string',
                  example:
                    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7gTERsv3nO-4I-R9C00Uor_m_nmxT0sE9Cg&s'
                }
              }
            }
          }
        },
        SignInSuccessResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Đăng nhập thành công' },
            statusCode: { type: 'integer', example: 200 },
            metadata: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid', example: 'b5a1f1a2-3c2f-4e2b-9c9a-123456789abc' },
                fullName: { type: 'string', example: 'Tran Dung' },
                email: { type: 'string', example: 'tranvandungksnb00@gmail.com' },
                isAdmin: { type: 'boolean', example: false },
                isBlocked: { type: 'boolean', example: false },
                avatar: {
                  type: 'string',
                  example:
                    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7gTERsv3nO-4I-R9C00Uor_m_nmxT0sE9Cg&s'
                },
                accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
              }
            }
          }
        },
        SignInErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Đăng nhập thất bại' },
            statusCode: { type: 'integer', example: 401 },
            metadata: {
              type: 'null',
              example: null
            }
          }
        },
        BadRequestErrorResponse: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer', example: 400 },
            message: { type: 'string', example: 'Bad request' },
            metadata: { type: 'null', example: null }
          }
        },
        UnAuthorizedErrorResponse: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer', example: 401 },
            message: { type: 'string', example: 'Unauthorized' },
            metadata: { type: 'null', example: null }
          }
        },
        ForbiddenErrorResponse: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer', example: 403 },
            message: { type: 'string', example: 'Forbidden' },
            metadata: { type: 'null', example: null }
          }
        },
        NotFoundErrorResponse: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer', example: 404 },
            message: { type: 'string', example: 'No data found in the database' },
            metadata: { type: 'null', example: null }
          }
        },
        ConflictErrorResponse: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer', example: 409 },
            message: { type: 'string', example: 'Data already exists in the database' },
            metadata: { type: 'null', example: null }
          }
        },
        ValidationErrorResponse: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer', example: 422 },
            message: { type: 'string', example: 'Dữ liệu không đúng định dạng' },
            stack: {
              type: 'string',
              example: 'Error: Dữ liệu không đúng định dạng\n    at validate.middleware.js:19:17'
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'fullName' },
                  message: { type: 'string', example: 'Tên đầy đủ là bắt buộc' }
                }
              }
            }
          }
        },
        InternalServerErrorResponse: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer', example: 500 },
            message: { type: 'string', example: 'Internal server error' },
            metadata: { type: 'null', example: null }
          }
        }
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT'
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js'] // load JSDoc từ routes
};

const openapiSpecification = swaggerJsdoc(options);
module.exports = openapiSpecification;
