'use strict';

function slugify(str) {
  return str
    .toString()
    .normalize('NFD') // Tách dấu ra
    .replace(/[\u0300-\u036f]/g, '') // Xóa toàn bộ dấu
    .replace(/đ/g, 'd') // Chuyển đ → d
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // Xóa ký tự đặc biệt
    .replace(/\s+/g, '-') // Đổi space → -
    .replace(/-+/g, '-') // Gom nhiều dấu - liền nhau
    .replace(/^-+|-+$/g, ''); // Xóa - đầu/cuối
}

module.exports = slugify;
