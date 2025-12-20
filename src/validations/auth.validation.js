'use strict';
const yup = require('yup');

function isValidEmailDomain(email) {
  if (!email.includes('@')) return false;
  const domain = email.split('@')[1];
  return /\.[a-z]{2,}$/.test(domain); // bắt buộc có .com, .vn
}

const signInValidationSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email('Email không đúng định dạng')
    .test('domain-check', 'Email thiếu đuôi domain', isValidEmailDomain)
    .required('Email là bắt buộc'),
  password: yup.string().trim().required('Mật khẩu là bắt buộc')
});

const signUpValidationSchema = yup.object({
  fullName: yup.string().trim().max(20, 'Tên đầy đủ không được quá 30 kí tự').required('Tên đầy đủ là bắt buộc'),
  email: yup.string().trim().email('Email không hợp lệ').required('Email là bắt buộc'),
  password: yup
    .string()
    .trim()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .matches(/[A-Z]/, 'Mật khẩu phải có ít nhất một ký tự viết hoa')
    .matches(/[a-z]/, 'Mật khẩu phải có ít nhất một ký tự viết thường')
    .matches(/[0-9]/, 'Mật khẩu phải có ít nhất một chữ số')
    .matches(/[@$!%*?&]/, 'Mật khẩu phải có ít nhất một ký tự đặc biệt (@$!%*?&)')
    .required('Mật khẩu là bắt buộc')
});

module.exports = { signInValidationSchema, signUpValidationSchema };
