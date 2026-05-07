const sql = require("mssql/msnodesqlv8");

const config = {
  server: "localhost",
  database: "DOANCUOIKI",
  driver: "ODBC Driver 17 for SQL Server",
  options: {
    instanceName: "SQLEXPRESS",
    trustedConnection: true, // Kết nối thẳng bằng quyền Windows (bỏ qua tài khoản sa)
    trustServerCertificate: true,
  },
};

const connectDB = async () => {
  try {
    await sql.connect(config);
    console.log("✅ Connected to SQL Server via Windows Authentication!");
  } catch (err) {
    console.log("❌ Lỗi kết nối Database. Vui lòng kiểm tra lại thông tin trong config/db.js !");
    console.log(err.message);
  }
};

module.exports = { sql, connectDB };
