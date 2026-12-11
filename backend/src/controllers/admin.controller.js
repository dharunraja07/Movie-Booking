const asyncHandler = require('../utils/asyncHandler');
const Movie = require('../models/Movie');
const Theatre = require('../models/Theatre');
const Booking = require('../models/Booking');
const User = require('../models/User');

const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalMovies, totalTheatres, totalBookings, totalUsers] = await Promise.all([
    Movie.countDocuments(),
    Theatre.countDocuments(),
    Booking.countDocuments(),
    User.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalMovies,
      totalTheatres,
      totalBookings,
      totalUsers,
    },
  });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

module.exports = {
  getDashboardStats,
  getAllUsers,
};

