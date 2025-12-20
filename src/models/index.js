'use strict';
const User = require('./user.model');
const Department = require('./department.model');
const Role = require('./role.model');
const Permission = require('./permission.model');

// Tree
Department.belongsTo(Department, {
  as: 'parent',
  foreignKey: 'parentId'
});

Department.hasMany(Department, {
  as: 'children',
  foreignKey: 'parentId'
});

/**
 * User -> Department
 */
Department.hasMany(User, {
  as: 'users',
  foreignKey: 'departmentId'
});

User.belongsTo(Department, {
  as: 'department',
  foreignKey: 'departmentId'
});

/**
 * =====================
 * Role & Permission
 * =====================
 */
// Role <-> Permission many-to-many
Role.belongsToMany(Permission, {
  through: { model: 'RolePermission', unique: false, timestamps: true },
  foreignKey: 'roleId',
  otherKey: 'permissionId',
  as: 'permissions'
});

Permission.belongsToMany(Role, {
  through: { model: 'RolePermission', unique: false, timestamps: true },
  foreignKey: 'permissionId',
  otherKey: 'roleId',
  as: 'roles'
});

/**
 * =====================
 * User & Role
 * =====================
 */
// User <-> Role many-to-many
User.belongsToMany(Role, {
  through: { model: 'UserRole', unique: false, timestamps: true },
  foreignKey: 'userId',
  otherKey: 'roleId',
  as: 'roles'
});

Role.belongsToMany(User, {
  through: { model: 'UserRole', unique: false, timestamps: true },
  foreignKey: 'roleId',
  otherKey: 'userId',
  as: 'users'
});

module.exports = {
  User,
  Department,
  Role,
  Permission
};
