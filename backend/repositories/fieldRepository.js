const { sql } = require("../config/db");

class FieldRepository {
  async getAllFields() {
    const pool = await sql.connect();
    const result = await pool.request().query("SELECT * FROM fields");
    return result.recordset;
  }

  async getFieldById(id) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("id", sql.Int, id)
      .query("SELECT * FROM fields WHERE id = @id");
    return result.recordset[0];
  }

  async getAllTimeSlots() {
    const pool = await sql.connect();
    const result = await pool.request().query("SELECT * FROM time_slots");
    return result.recordset;
  }

  async getAvailableSlotsByDate(date) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("date", sql.Date, date)
      .query(`
        SELECT 
          f.id AS field_id,
          f.name AS field_name,
          f.price_per_hour,
          ts.id AS time_slot_id,
          ts.start_time,
          ts.end_time
        FROM fields f
        CROSS JOIN time_slots ts
        WHERE NOT EXISTS (
          SELECT 1
          FROM bookings b
          WHERE b.field_id = f.id
            AND b.time_slot_id = ts.id
            AND b.booking_date = @date
            AND b.status = 'confirmed'
        )
      `);
    return result.recordset;
  }

  async createField(fieldData) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("name", sql.NVarChar, fieldData.name)
      .input("location", sql.NVarChar, fieldData.location)
      .input("price_per_hour", sql.Decimal(10, 2), fieldData.pricePerHour || fieldData.price_per_hour)
      .input("image_url", sql.NVarChar, fieldData.imageUrl || fieldData.image_url)
      .input("description", sql.NVarChar, fieldData.description)
      .query(`
        INSERT INTO fields (name, location, price_per_hour, image_url, description, status)
        OUTPUT INSERTED.*
        VALUES (@name, @location, @price_per_hour, @image_url, @description, 'available')
      `);
    return result.recordset[0];
  }

  async updateField(id, fieldData) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("id", sql.Int, id)
      .input("name", sql.NVarChar, fieldData.name)
      .input("location", sql.NVarChar, fieldData.location)
      .input("price_per_hour", sql.Decimal(10, 2), fieldData.pricePerHour || fieldData.price_per_hour)
      .input("image_url", sql.NVarChar, fieldData.imageUrl || fieldData.image_url)
      .input("description", sql.NVarChar, fieldData.description)
      .query(`
        UPDATE fields
        SET name = @name, location = @location, price_per_hour = @price_per_hour, image_url = @image_url, description = @description
        OUTPUT INSERTED.*
        WHERE id = @id
      `);
    return result.recordset[0];
  }

  async deleteField(id) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("id", sql.Int, id)
      .query("DELETE FROM fields WHERE id = @id");
    return result.rowsAffected[0] > 0;
  }
}

module.exports = new FieldRepository();
