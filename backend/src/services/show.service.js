const Show = require('../models/Show');
const Movie = require('../models/Movie');
const Theatre = require('../models/Theatre');
const Screen = require('../models/Screen');
const AppError = require('../utils/AppError');

const getShows = async (filters = {}) => {
  const query = {};
  if (filters.movie) query.movie = filters.movie;
  if (filters.theatre) query.theatre = filters.theatre;
  if (filters.date) {
    const startOfDay = new Date(filters.date);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(filters.date);
    endOfDay.setUTCHours(23, 59, 59, 999);
    query.showDate = { $gte: startOfDay, $lte: endOfDay };
  }

  return Show.find(query)
    .populate('movie', 'title posterUrl duration language genre rating')
    .populate('theatre', 'name location address')
    .populate('screen', 'screenName totalSeats')
    .sort({ showDate: 1, startTime: 1 });
};

const getShowById = async (id) => {
  const show = await Show.findById(id)
    .populate('movie')
    .populate('theatre')
    .populate('screen');

  if (!show) {
    throw new AppError('Show not found.', 404);
  }
  return show;
};

const getShowSeats = async (showId) => {
  const show = await Show.findById(showId)
    .populate('movie', 'title duration language')
    .populate('theatre', 'name location')
    .populate('screen', 'screenName totalSeats seatLayout');

  if (!show) {
    throw new AppError('Show not found.', 404);
  }

  const bookedSet = new Set(show.bookedSeats || []);
  const seats = (show.screen?.seatLayout || []).map((seat) => ({
    seatNumber: seat.seatNumber,
    row: seat.row,
    category: seat.category,
    price: show.ticketPrice + (seat.priceOffset || 0),
    status: bookedSet.has(seat.seatNumber) ? 'booked' : 'available',
  }));

  return {
    show: {
      _id: show._id,
      movie: show.movie,
      theatre: show.theatre,
      screen: {
        _id: show.screen?._id,
        screenName: show.screen?.screenName,
        totalSeats: show.screen?.totalSeats,
      },
      showDate: show.showDate,
      startTime: show.startTime,
      endTime: show.endTime,
      ticketPrice: show.ticketPrice,
    },
    seats,
  };
};

const createShow = async (showData) => {
  const [movie, theatre, screen] = await Promise.all([
    Movie.findById(showData.movie),
    Theatre.findById(showData.theatre),
    Screen.findById(showData.screen),
  ]);

  if (!movie) throw new AppError('Movie not found.', 404);
  if (!theatre) throw new AppError('Theatre not found.', 404);
  if (!screen) throw new AppError('Screen not found.', 404);

  if (String(screen.theatre) !== String(theatre._id)) {
    throw new AppError('Selected screen does not belong to the selected theatre.', 400);
  }

  return Show.create(showData);
};

const updateShow = async (id, updateData) => {
  const show = await Show.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
  if (!show) {
    throw new AppError('Show not found.', 404);
  }
  return show;
};

const deleteShow = async (id) => {
  const show = await Show.findByIdAndDelete(id);
  if (!show) {
    throw new AppError('Show not found.', 404);
  }
  return show;
};

module.exports = {
  getShows,
  getShowById,
  getShowSeats,
  createShow,
  updateShow,
  deleteShow,
};

