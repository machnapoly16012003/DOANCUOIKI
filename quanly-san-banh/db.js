const sql = require("mssql");

const config = {
  user: "sa",
  password: "123456",
  server: "localhost",
  database: "DOANCUOIKI",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

module.exports = { sql, config };