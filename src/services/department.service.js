'use strict';
const { Department } = require('../models');
const sequelize = require('../db');
const { HttpNotFoundError } = require('../core/error.response');

class DepartmentService {
  /**
   * Lấy toàn bộ cây phòng ban dạng nested
   */
  // async getFullTree() {
  //   const [rows] = await sequelize.query(`
  //     WITH RECURSIVE tree AS (
  //       SELECT id, name, description, "parentId", 0 AS level
  //       FROM "Departments"
  //       WHERE "parentId" IS NULL

  //       UNION ALL

  //       SELECT d.id, d.name, d.description, d."parentId", t.level + 1
  //       FROM "Departments" d
  //       JOIN tree t ON d."parentId" = t.id
  //     )
  //     SELECT id, name, description, "parentId", level
  //     FROM tree
  //     ORDER BY level;
  //   `);

  //   // Build nested structure
  //   const map = new Map();
  //   rows.forEach((row) => {
  //     map.set(row.id, { ...row, children: [] });
  //   });

  //   const roots = [];
  //   rows.forEach((row) => {
  //     if (row.parentId === null) {
  //       roots.push(map.get(row.id));
  //     } else {
  //       const parent = map.get(row.parentId);
  //       if (parent) parent.children.push(map.get(row.id));
  //     }
  //   });

  //   return roots;
  // }

  async getFullTree() {
    const [rows] = await sequelize.query(`
    WITH RECURSIVE tree AS (
      SELECT
        id,
        name,
        description,
        "parentId",
        "createdAt",
        "updatedAt",
        0 AS level
      FROM "Departments"
      WHERE "parentId" IS NULL

      UNION ALL

      SELECT
        d.id,
        d.name,
        d.description,
        d."parentId",
        d."createdAt",
        d."updatedAt",
        t.level + 1
      FROM "Departments" d
      JOIN tree t ON d."parentId" = t.id
    )
    SELECT
      id,
      name,
      description,
      "parentId",
      "createdAt",
      "updatedAt",
      level
    FROM tree
    ORDER BY level, "createdAt";
  `);

    // Build nested structure
    const map = new Map();

    rows.forEach((row) => {
      map.set(row.id, {
        ...row,
        children: []
      });
    });

    const roots = [];

    rows.forEach((row) => {
      if (row.parentId === null) {
        roots.push(map.get(row.id));
      } else {
        const parent = map.get(row.parentId);
        if (parent) {
          parent.children.push(map.get(row.id));
        }
      }
    });

    return roots;
  }

  /**
   * Tạo mới phòng ban
   * @param {Object} data { name, description, parentId? }
   */
  async create(data) {
    const transaction = await sequelize.transaction();
    try {
      const department = await Department.create(data, { transaction });
      await transaction.commit();
      return department;
    } catch (error) {
      await transaction.rollback();
      throw error; // Hook trong model sẽ bắt cycle hoặc validation error
    }
  }

  /**
   * Lấy một phòng ban theo ID
   * @param {String} id
   * @param {Boolean} includeRelations
   */
  async getById(id, includeRelations = true) {
    const options = { where: { id } };

    if (includeRelations) {
      options.include = [
        { model: Department, as: 'parent', attributes: ['id', 'name'] },
        { model: Department, as: 'children', attributes: ['id', 'name'] }
      ];
    }

    const department = await Department.findOne(options);
    if (!department) {
      throw new HttpNotFoundError('Phòng ban không tồn tại');
    }

    return department;
  }

  /**
   * Lấy subtree (tất cả con cháu) của một phòng ban
   * @param {String} id
   */
  async getSubtree(id) {
    const [results] = await sequelize.query(
      `
      WITH RECURSIVE subtree AS (
        SELECT id, name, description, "parentId", 0 AS level
        FROM "Departments" WHERE id = :id

        UNION ALL

        SELECT d.id, d.name, d.description, d."parentId", s.level + 1
        FROM "departments" d
        JOIN subtree s ON d."parentId" = s.id
      )
      SELECT id, name, description, "parentId", level FROM subtree ORDER BY level;
    `,
      {
        replacements: { id },
        type: sequelize.QueryTypes.SELECT
      }
    );

    return results;
  }

  /**
   * Lấy đường dẫn từ root đến phòng ban (ancestors)
   * @param {String} id
   */
  async getAncestors(id) {
    const [results] = await sequelize.query(
      `
      WITH RECURSIVE ancestors AS (
        SELECT id, name, "parentId", 1 AS level
        FROM "departments" WHERE id = :id

        UNION ALL

        SELECT d.id, d.name, d."parentId", a.level + 1
        FROM "departments" d
        JOIN ancestors a ON d.id = a."parentId"
      )
      SELECT id, name, level FROM ancestors ORDER BY level DESC;
    `,
      {
        replacements: { id },
        type: sequelize.QueryTypes.SELECT
      }
    );

    return results;
  }

  /**
   * Cập nhật phòng ban
   * @param {String} id
   * @param {Object} data { name?, description?, parentId? }
   */
  async update(id, data) {
    const transaction = await sequelize.transaction();
    try {
      const department = await Department.findByPk(id, { transaction });
      if (!department) {
        throw new HttpNotFoundError('Phòng ban không tồn tại');
      }

      const allowedFields = ['name', 'description', 'parentId'];
      const updates = {};
      allowedFields.forEach((field) => {
        if (data[field] !== undefined) updates[field] = data[field];
      });

      await department.update(updates, { transaction });
      await transaction.commit();

      return await this.getById(id); // trả về data mới nhất
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Xóa phòng ban (cascade delete các con nhờ onDelete: 'CASCADE')
   * @param {String} id
   */
  async delete(id) {
    const transaction = await sequelize.transaction();
    try {
      const department = await Department.findByPk(id);
      if (!department) {
        throw new HttpNotFoundError('Phòng ban không tồn tại');
      }

      await department.destroy({ transaction });
      await transaction.commit();

      return department;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Lấy danh sách tất cả phòng ban dạng flat (dùng cho dropdown, select...)
   * @param {Object} options
   */
  async getAllFlat(options = {}) {
    return await Department.findAll({
      attributes: ['id', 'name', 'parentId'],
      order: [['name', 'ASC']],
      ...options
    });
  }
}

module.exports = new DepartmentService();
