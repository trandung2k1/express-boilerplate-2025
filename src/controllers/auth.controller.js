'use strict';

const config = require('../config');
const { ResponseOK } = require('../core/success.response');
const authService = require('../services/auth.service');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');

class AuthController {
  async signIn(req, res) {
    const result = await authService.signIn(req.body);
    const accessToken = generateAccessToken(result);
    const refreshToken = generateRefreshToken(result);
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true, // JS không đọc được (chống XSS)
      secure: config.NODE_ENV === 'production', // chỉ gửi qua HTTPS
      sameSite: 'strict', // chống CSRF
      maxAge: 5 * 60 * 60 * 1000 // 15 phút
    });
    return new ResponseOK('Đăng nhập thành công', {
      ...result,
      accessToken
    }).send(res);
  }

  async signUp(req, res) {
    const result = await authService.signUp(req.body);
    return new ResponseOK('Đăng ký thành công', result).send(res);
  }
}

module.exports = new AuthController();
