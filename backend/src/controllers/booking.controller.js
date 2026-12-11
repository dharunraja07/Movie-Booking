const asyncHandler = require('../utils/asyncHandler');
const bookingService = require('../services/booking.service');

const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking({
    userId: req.user._id,
    showId: req.body.showId,
    selectedSeats: req.body.selectedSeats,
  });

  res.status(201).json({
    success: true,
    message: 'Booking confirmed successfully.',
    data: booking,
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getMyBookings(req.user._id);
  res.status(200).json({ success: true, count: bookings.length, data: bookings });
});

const getBookingById = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(req.params.id, req.user);
  res.status(200).json({ success: true, data: booking });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: 'Booking cancelled successfully.',
    data: booking,
  });
});

const getAllBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getAllBookings();
  res.status(200).json({ success: true, count: bookings.length, data: bookings });
});

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
};

