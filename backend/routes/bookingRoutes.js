const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");

router.post("/", bookingController.createBooking);
router.get("/", bookingController.getAllBookings);
router.get("/user/:id", bookingController.getUserBookings);
router.delete("/:id", bookingController.deleteBooking);
router.put("/:id/status", bookingController.updateStatus);

module.exports = router;
