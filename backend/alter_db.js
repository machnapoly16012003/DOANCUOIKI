const { sql, connectDB } = require("./config/db");

const alterDatabase = async () => {
  try {
    await connectDB();
    const pool = await sql.connect();
    await pool.request().query(`
      IF NOT EXISTS (
        SELECT * FROM sys.columns 
        WHERE object_id = OBJECT_ID(N'[dbo].[fields]') AND name = 'image_url'
      )
      BEGIN
        ALTER TABLE fields ADD image_url NVARCHAR(MAX);
      END

      IF NOT EXISTS (
        SELECT * FROM sys.columns 
        WHERE object_id = OBJECT_ID(N'[dbo].[fields]') AND name = 'description'
      )
      BEGIN
        ALTER TABLE fields ADD description NVARCHAR(MAX);
      END
    `);
    console.log("✅ Cập nhật database thành công: Thêm cột image_url và description vào bảng fields.");
  } catch (err) {
    console.log("❌ Lỗi cập nhật database:", err.message);
  } finally {
    process.exit(0);
  }
};

alterDatabase();
