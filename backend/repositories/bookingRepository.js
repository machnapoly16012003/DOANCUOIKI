const { sql } = require("../config/db");

class BookingRepository {
  async checkSlotExists(fieldId, date, timeSlotId) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("field_id", sql.Int, fieldId)
      .input("booking_date", sql.Date, date)
      .input("time_slot_id", sql.Int, timeSlotId)
      .query(`
        SELECT * FROM bookings
        WHERE field_id = @field_id
        AND booking_date = @booking_date
        AND time_slot_id = @time_slot_id
        AND status = 'confirmed'
      `);
    return result.recordset.length > 0;
  }

  async checkOverlap(fieldId, date, startTime, endTime) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("field_id", sql.Int, fieldId)
      .input("req_date", sql.Date, date)
      .input("req_start", sql.Time, startTime)
      .input("req_end", sql.Time, endTime)
      .query(`
        DECLARE @NewStart DATETIME = CAST(@req_date AS DATETIME) + CAST(@req_start AS DATETIME);
        DECLARE @NewEnd DATETIME = DATEADD(day, CASE WHEN @req_start >= @req_end THEN 1 ELSE 0 END, CAST(@req_date AS DATETIME)) + CAST(@req_end AS DATETIME);

        SELECT b.id FROM bookings b
        JOIN time_slots ts ON b.time_slot_id = ts.id
        WHERE b.field_id = @field_id
        AND b.status = 'confirmed'
        AND b.booking_date IN (DATEADD(day, -1, @req_date), @req_date, DATEADD(day, 1, @req_date))
        AND (
            (CAST(b.booking_date AS DATETIME) + CAST(ts.start_time AS DATETIME)) < @NewEnd
            AND 
            (DATEADD(day, CASE WHEN ts.start_time >= ts.end_time THEN 1 ELSE 0 END, CAST(b.booking_date AS DATETIME)) + CAST(ts.end_time AS DATETIME)) > @NewStart
        )
      `);
    return result.recordset.length > 0;
  }

  async getOrCreateTimeSlot(startTime, endTime) {
    const pool = await sql.connect();
    // Check if slot exists
    const check = await pool.request()
      .input("start_time", sql.Time, startTime)
      .input("end_time", sql.Time, endTime)
      .query(`SELECT id FROM time_slots WHERE start_time = @start_time AND end_time = @end_time`);
      
    if (check.recordset.length > 0) {
      return check.recordset[0].id;
    }
    
    // Insert new slot
    const insert = await pool.request()
      .input("start_time", sql.Time, startTime)
      .input("end_time", sql.Time, endTime)
      .query(`INSERT INTO time_slots (start_time, end_time) OUTPUT inserted.id VALUES (@start_time, @end_time)`);
      
    return insert.recordset[0].id;
  }

  async getTimeSlotById(timeSlotId) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("id", sql.Int, timeSlotId)
      .query(`SELECT start_time, end_time FROM time_slots WHERE id = @id`);
    return result.recordset[0];
  }

  async createBooking(userId, fieldId, date, timeSlotId, status = 'pending') {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("user_id", sql.Int, userId)
      .input("field_id", sql.Int, fieldId)
      .input("booking_date", sql.Date, date)
      .input("time_slot_id", sql.Int, timeSlotId)
      .input("status", sql.NVarChar, status)
      .query(`
        INSERT INTO bookings (user_id, field_id, booking_date, time_slot_id, status)
        OUTPUT inserted.*
        VALUES (@user_id, @field_id, @booking_date, @time_slot_id, @status)
      `);
    return result.recordset[0];
  }

  async updateBookingStatus(bookingId, status) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("id", sql.Int, bookingId)
      .input("status", sql.NVarChar, status)
      .query(`UPDATE bookings SET status = @status WHERE id = @id`);
    return result.rowsAffected[0] > 0;
  }

  async getBookingsByUser(userId) {
    const pool = await sql.connect();
    const result = await pool.request()
      .input("user_id", sql.Int, userId)
      .query(`
        SELECT 
          b.id, b.booking_date, b.status,
          f.name AS field_name, f.price_per_hour,
          ts.start_time, ts.end_time
        FROM bookings b
        JOIN fields f ON b.field_id = f.id
        JOIN time_slots ts ON b.time_slot_id = ts.id
        WHERE b.user_id = @user_id
        ORDER BY b.booking_date DESC, ts.start_time DESC
      `);
    return result.recordset;
  }

  async getAllBookings() {
    const pool = await sql.connect();
    const result = await pool.request()
      .query(`
        SELECT 
          b.id, b.user_id as userId, b.booking_date, b.status,
          f.name AS field_name, f.price_per_hour,
          ts.start_time, ts.end_time
        FROM bookings b
        JOIN fields f ON b.field_id = f.id
        JOIN time_slots ts ON b.time_slot_id = ts.id
        ORDER BY b.booking_date DESC, ts.start_time DESC
      `);
    return result.recordset;
  }

  async deleteBooking(bookingId) {
    const pool = await sql.connect();
    // Delete associated payments first to avoid foreign key constraints
    await pool.request().input("booking_id", sql.Int, bookingId).query(`DELETE FROM payments WHERE booking_id = @booking_id`);
    // Delete the booking
    const result = await pool.request()
      .input("id", sql.Int, bookingId)
      .query(`DELETE FROM bookings WHERE id = @id`);
    return result.rowsAffected[0] > 0;
  }
}

module.exports = new BookingRepository();
