const { Sequelize } = require("sequelize");

const sequelize = new Sequelize("test", "root", "hariom@0174", {
  host: "127.0.0.1",
  dialect: "mysql",
  // logging: console.log,
  logging: false,
  port: 3306,
});

module.exports = sequelize;
