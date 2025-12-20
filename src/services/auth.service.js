'use strict';
const {
  HttpNotFoundError,
  HttpConflictError,
  HttpUnAuthorizedError,
  HttpForbiddenError
} = require('../core/error.response');
const { User, Role } = require('../models');

class AuthService {
  async signUp(model) {
    const { email, password, fullName } = model;

    const existedUser = await User.findOne({ where: { email } });
    if (existedUser) {
      throw new HttpConflictError('Email already exists');
    }

    const user = await User.create({
      email,
      password,
      fullName
    });

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatar: user.avatar,
      isAdmin: user.isAdmin,
      isBlocked: user.isBlocked
    };
  }

  /**
   * Đăng nhập
   */
  async signIn(model) {
    const { email, password } = model;

    // 1. Tìm user
    const user = await User.findOne({
      where: { email },
      include: [
        {
          model: Role,
          as: 'roles',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!user) {
      throw new HttpNotFoundError('Email not found');
    }

    // 2. Check bị block
    if (user.isBlocked) {
      throw new HttpForbiddenError('Account is blocked');
    }

    // 3. So sánh password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new HttpUnAuthorizedError('Email or password is incorrect');
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatar: user.avatar,
      isAdmin: user.isAdmin,
      isBlocked: user.isBlocked
    };
  }
}

module.exports = new AuthService();
