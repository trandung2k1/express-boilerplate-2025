'use strict';
const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const validateMiddleware = require('../middlewares/validate.middleware');
const { signInValidationSchema, signUpValidationSchema } = require('../validations/auth.validation');
const catchAsync = require('../utils/catchAsync');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication APIs
 */

/**
 * @swagger
 * /api/auth/signUp:
 *   post:
 *     summary: User sign up
 *     description: Register a new user account
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - fullName
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: tranvandungksnb00@gmail.com
 *               password:
 *                 type: string
 *                 example: Tranvandung2001@
 *               fullName:
 *                 type: string
 *                 example: Tran Dung
 *     responses:
 *       200:
 *         description: Đăng ký thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SignUpSuccessResponse'
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       409:
 *         description: Email already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ConflictErrorResponse'
 */

router.post('/signUp', validateMiddleware(signUpValidationSchema), catchAsync(authController.signUp));

/**
 * @swagger
 * /api/auth/signIn:
 *   post:
 *     summary: User sign in
 *     description: Login with email and password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SignInDto'
 *     responses:
 *       200:
 *         description: Login successfully
 *         content:
 *           application/json:
 *             schema:
 *                   $ref: '#/components/schemas/SignInSuccessResponse'
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: Login failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SignInErrorResponse'
 */
router.post('/signIn', validateMiddleware(signInValidationSchema), authController.signIn);

module.exports = router;
