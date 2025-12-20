'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const { HttpConflictError, HttpBadRequestError } = require('../core/error.response');

const Department = sequelize.define(
  'Department',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },

    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true
      }
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },

    // Parent trực tiếp (null = root)
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'Departments',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    }
  },
  {
    tableName: 'Departments',
    timestamps: true,
    paranoid: false,

    indexes: [{ fields: ['parentId'] }, { fields: ['name'], unique: true }],

    hooks: {
      /**
       * Chỉ check cycle khi UPDATE parentId
       */
      beforeUpdate: async (department) => {
        if (!department.changed('parentId')) return;

        const newParentId = department.parentId;

        // cho phép đưa về root
        if (!newParentId) return;

        // self reference
        if (newParentId === department.id) {
          throw new HttpConflictError('Phòng ban không thể là cha của chính nó');
        }

        // Lấy toàn bộ descendant (KHÔNG gồm chính nó)
        const descendants = await getAllDescendantIds(department.id);

        if (descendants.includes(newParentId)) {
          throw new HttpBadRequestError('Không thể gán phòng ban con làm cha (gây vòng lặp)');
        }
      }
    }
  }
);

/**
 * Lấy tất cả ID con cháu của 1 department (KHÔNG gồm chính nó)
 */
async function getAllDescendantIds(departmentId) {
  if (!departmentId) return [];

  const rows = await sequelize.query(
    `
    WITH RECURSIVE subtree AS (
      SELECT id
      FROM "Departments"
      WHERE "parentId" = :departmentId

      UNION ALL

      SELECT d.id
      FROM "Departments" d
      INNER JOIN subtree s ON d."parentId" = s.id
    )
    SELECT id FROM subtree;
    `,
    {
      replacements: { departmentId },
      type: sequelize.QueryTypes.SELECT
    }
  );

  return rows.map((row) => row.id);
}

module.exports = Department;
