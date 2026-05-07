const { sql } = require("../config/db");

class UserRepository {
  async findByEmail(email) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("email", sql.NVarChar, email)
      .query("SELECT * FROM users WHERE email = @email");
    return result.recordset[0];
  }

  async createUser(name, email, password, role = 'user') {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("name", sql.NVarChar, name)
      .input("email", sql.NVarChar, email)
      .input("password", sql.NVarChar, password)
      .input("role", sql.NVarChar, role)
      .query(`
        INSERT INTO users (name, email, password, role)
        OUTPUT inserted.id, inserted.name, inserted.email, inserted.role
        VALUES (@name, @email, @password, @role)
      `);
    return result.recordset[0];
  }
}

module.exports = new UserRepository();
