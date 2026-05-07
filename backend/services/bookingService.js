const bookingRepository = require("../repositories/bookingRepository");

class BookingService {
  async createBooking(data) {
    let { user_id, field_id, booking_date, time_slot_id, start_time, end_time } = data;

    // Handle custom time slot
    if (!time_slot_id && start_time && end_time) {
      // Basic validation for time format HH:MM
      if (start_time.length === 5) start_time += ':00';
      if (end_time.length === 5) end_time += ':00';
      time_slot_id = await bookingRepository.getOrCreateTimeSlot(start_time, end_time);
    }

    // Validation
    if (!user_id || !field_id || !booking_date || !time_slot_id) {
      throw { statusCode: 400, message: "Missing required fields or invalid time slot" };
    }

    if (isNaN(Date.parse(booking_date))) {
      throw { statusCode: 400, message: "Invalid date format" };
    }

    // Lấy startTime và endTime để check overlap
    let checkStart = start_time;
    let checkEnd = end_time;
    if (!checkStart || !checkEnd) {
      const slot = await bookingRepository.getTimeSlotById(time_slot_id);
      if (slot) {
        checkStart = slot.start_time;
        checkEnd = slot.end_time;
      }
    }

    // Check trùng slot
    if (checkStart && checkEnd) {
      const isOverlapped = await bookingRepository.checkOverlap(field_id, booking_date, checkStart, checkEnd);
      if (isOverlapped) {
        throw { statusCode: 400, message: "The selected time overlaps with an existing booking" };
      }
    } else {
      // Fallback
      const isBooked = await bookingRepository.checkSlotExists(field_id, booking_date, time_slot_id);
      if (isBooked) {
        throw { statusCode: 400, message: "Slot has already been booked" };
      }
    }

    // Trong thực tế, đây là nơi ta có thể mở Transaction (sql.Transaction) 
    // để tránh race condition, tuy nhiên với mô hình đơn giản ta có thể dùng UQ_booking trong SQL
    // Database đã có constraint UNIQUE (field_id, booking_date, time_slot_id) nên sẽ an toàn ở cấp DB

    const booking = await bookingRepository.createBooking(user_id, field_id, booking_date, time_slot_id);
    return booking;
  }

  _mapBooking(b) {
    const timeToHHMM = (timeVal) => {
      if (typeof timeVal === 'string') {
        return timeVal.includes('T') ? timeVal.substring(11, 16) : timeVal.substring(0, 5);
      }
      if (timeVal instanceof Date) {
        return timeVal.toISOString().substring(11, 16);
      }
      return timeVal;
    };

    return {
      id: b.id.toString(),
      userId: b.userId ? b.userId.toString() : (b.user_id ? b.user_id.toString() : ""),
      fieldId: "", 
      field: {
        name: b.field_name,
        pricePerHour: b.price_per_hour
      },
      date: new Date(b.booking_date).toISOString().split('T')[0],
      startTime: timeToHHMM(b.start_time),
      endTime: timeToHHMM(b.end_time),
      status: b.status,
      totalAmount: b.price_per_hour
    };
  }

  async getUserBookings(userId) {
    if (!userId) {
      throw { statusCode: 400, message: "User ID is required" };
    }
    const bookings = await bookingRepository.getBookingsByUser(userId);
    return bookings.map(b => this._mapBooking(b));
  }

  async getAllBookings() {
    const bookings = await bookingRepository.getAllBookings();
    return bookings.map(b => this._mapBooking(b));
  }

  async deleteBooking(bookingId) {
    if (!bookingId) {
      throw { statusCode: 400, message: "Booking ID is required" };
    }
    const success = await bookingRepository.deleteBooking(bookingId);
    if (!success) {
      throw { statusCode: 404, message: "Booking not found" };
    }
    return success;
  }

  async updateBookingStatus(bookingId, status) {
    if (!bookingId || !status) {
      throw { statusCode: 400, message: "Booking ID and status are required" };
    }
    const success = await bookingRepository.updateBookingStatus(bookingId, status);
    if (!success) {
      throw { statusCode: 404, message: "Booking not found" };
    }
    return success;
  }
}

module.exports = new BookingService();
