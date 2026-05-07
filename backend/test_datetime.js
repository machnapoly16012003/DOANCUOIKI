const { sql, connectDB } = require("./config/db");

const testSQL = async () => {
  await connectDB();
  const pool = await sql.connect();
  const result = await pool.request().query(`
    DECLARE @d DATE = '2026-05-07';
    DECLARE @t TIME = '23:00:00';
    SELECT CAST(@d AS DATETIME) + CAST(@t AS DATETIME) AS combined
  `);
  console.log(result.recordset);
  process.exit();
};

testSQL();
