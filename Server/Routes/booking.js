const express = require("express");
const router = express.Router();
const {protect}  = require("../Middleware/authMiddleware");
const {createBooking , getMyBookings, getBookingDetails , cancelBooking , respondToBooking} = require("../Controller/booking");

router.post("/" , protect , createBooking);
router.get("/my-bookings" , protect , getMyBookings);
router.get("/:id" , protect , getBookingDetails);
router.patch("/:id/cancel", protect, cancelBooking);
router.patch("/:id/respond", protect, respondToBooking);

module.exports = router;