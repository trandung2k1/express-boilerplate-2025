// routes/departmentRoutes.js
'use strict';

const { Router } = require('express');
const catchAsync = require('../utils/catchAsync');
const departmentController = require('../controllers/department.controller'); // path đến controller

const router = Router();

/**
 * GET /api/departments/tree
 * Lấy toàn bộ cây phòng ban dạng nested
 */
router.get('/tree', catchAsync(departmentController.getTree));

/**
 * GET /api/departments/:id
 * Lấy chi tiết một phòng ban
 */
router.get('/:id', catchAsync(departmentController.getById));

/**
 * POST /api/departments
 * Tạo mới phòng ban
 */
router.post('/', catchAsync(departmentController.create));

/**
 * PATCH /api/departments/:id
 * Cập nhật phòng ban (name, description, parentId để di chuyển)
 */
router.patch('/:id', catchAsync(departmentController.update));

/**
 * DELETE /api/departments/:id
 * Xóa phòng ban và toàn bộ con cháu (cascade)
 */
router.delete('/:id', catchAsync(departmentController.delete));

module.exports = router;
