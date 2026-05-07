const bookingService = require("../services/bookingService");

class BookingController {
  async createBooking(req, res, next) {
    try {
      const data = req.body;
      const result = await bookingService.createBooking(data);
      res.status(201).json({ success: true, message: "Booking created successfully", data: result });
    } catch (error) {
      next(error);
    }
  }

  async getUserBookings(req, res, next) {
    try {
      const { id } = req.params;
      const result = await bookingService.getUserBookings(id);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getAllBookings(req, res, next) {
    try {
      const result = await bookingService.getAllBookings();
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteBooking(req, res, next) {
    try {
      const { id } = req.params;
      await bookingService.deleteBooking(id);
      res.json({ success: true, message: "Booking deleted successfully" });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await bookingService.updateBookingStatus(id, status);
      res.json({ success: true, message: "Booking status updated successfully" });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BookingController();
