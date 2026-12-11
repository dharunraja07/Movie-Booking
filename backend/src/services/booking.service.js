const Booking = require('../models/Booking');
const Show = require('../models/Show');
const AppError = require('../utils/AppError');
const {
  calculateTotalAmount,
  checkSeatAvailability,
  generateBookingReference,
} = require('../utils/seatHelper');

const createBooking = async ({ userId, showId, selectedSeats }) => {
  if (!showId) {
    throw new AppError('Show ID is required.', 400);
  }

  const show = await Show.findById(showId).populate('screen');
  if (!show) {
    throw new AppError('Show not found.', 404);
  }

  const seatLayout = show.screen?.seatLayout || [];
  const availability = checkSeatAvailability(seatLayout, show.bookedSeats, selectedSeats);
  if (!availability.available) {
    throw new AppError(availability.message, 400);
  }

  // Always compute total price on the backend
  const totalAmount = calculateTotalAmount(show.ticketPrice, seatLayout, selectedSeats);

  // Atomic conditional update to prevent two customers from booking the same seat simultaneously
  const updatedShow = await Show.findOneAndUpdate(
    {
      _id: showId,
      bookedSeats: { $nin: selectedSeats },
    },
    {
      $push: { bookedSeats: { $each: selectedSeats } },
    },
    { new: true }
  );

  if (!updatedShow) {
    throw new AppError('One or more selected seats were just booked by another user.', 409);
  }

  try {
    const booking = await Booking.create({
      user: userId,
      show: showId,
      selectedSeats,
      totalAmount,
      bookingReference: generateBookingReference(),
      bookingStatus: 'confirmed',
    });

    return Booking.findById(booking._id).populate({
      path: 'show',
      populate: [
        { path: 'movie', select: 'title posterUrl duration language genre' },
        { path: 'theatre', select: 'name location address' },
        { path: 'screen', select: 'screenName' },
      ],
    });
  } catch (error) {
    // Rollback reserved seats if booking creation fails
    await Show.findByIdAndUpdate(showId, {
      $pull: { bookedSeats: { $in: selectedSeats } },
    });
    throw error;
  }
};

const getMyBookings = async (userId) => {
  return Booking.find({ user: userId })
    .populate({
      path: 'show',
      populate: [
        { path: 'movie', select: 'title posterUrl duration language genre' },
        { path: 'theatre', select: 'name location address' },
        { path: 'screen', select: 'screenName' },
      ],
    })
    .sort({ createdAt: -1 });
};

const getBookingById = async (bookingId, requestUser) => {
  const booking = await Booking.findById(bookingId)
    .populate('user', 'name email phone')
    .populate({
      path: 'show',
      populate: [
        { path: 'movie', select: 'title posterUrl duration language genre' },
        { path: 'theatre', select: 'name location address' },
        { path: 'screen', select: 'screenName' },
      ],
    });

  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  const isOwner = String(booking.user._id || booking.user) === String(requestUser._id || requestUser.id);
  if (!isOwner && requestUser.role !== 'admin') {
    throw new AppError('You are not authorized to view this booking.', 403);
  }

  return booking;
};

const cancelBooking = async (bookingId, requestUser) => {
  const booking = await Booking.findById(bookingId).populate('show');
  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  const isOwner = String(booking.user) === String(requestUser._id || requestUser.id);
  if (!isOwner && requestUser.role !== 'admin') {
    throw new AppError('You are not authorized to cancel this booking.', 403);
  }

  if (booking.bookingStatus === 'cancelled') {
    throw new AppError('This booking is already cancelled.', 400);
  }

  booking.bookingStatus = 'cancelled';
  await booking.save();

  // Release seats back to the show
  await Show.findByIdAndUpdate(booking.show._id || booking.show, {
    $pull: { bookedSeats: { $in: booking.selectedSeats } },
  });

  return booking;
};

const getAllBookings = async () => {
  return Booking.find()
    .populate('user', 'name email phone')
    .populate({
      path: 'show',
      populate: [
        { path: 'movie', select: 'title' },
        { path: 'theatre', select: 'name location' },
        { path: 'screen', select: 'screenName' },
      ],
    })
    .sort({ createdAt: -1 });
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
};

