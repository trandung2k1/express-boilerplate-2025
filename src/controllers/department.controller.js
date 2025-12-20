'use strict';
const { ResponseOK, ResponseCREATED } = require('../core/success.response');
const departmentService = require('../services/department.service');

class DepartmentController {
  async getTree(req, res) {
    const tree = await departmentService.getFullTree();
    return new ResponseOK('Lấy danh sánh phòng ban theo mô hình cây', tree).send(res);
  }

  async create(req, res) {
    const department = await departmentService.create(req.body);
    return new ResponseCREATED('Tạo phòng ban thành công', department).send(res);
  }

  async getById(req, res) {
    const department = await departmentService.getById(req.params.id);
    return new ResponseOK('Lấy phòng ban thành công', department).send(res);
  }

  async update(req, res) {
    const department = await departmentService.update(req.params.id, req.body);
    return new ResponseOK('Chỉnh sửa phòng ban thành công', department).send(res);
  }

  async delete(req, res) {
    const department = await departmentService.delete(req.params.id);
    return new ResponseOK('Xóa phòng ban thành công', department).send(res);
  }
}

module.exports = new DepartmentController();
