const Screen = require('../models/Screen');
const Theatre = require('../models/Theatre');
const AppError = require('../utils/AppError');
const { generateSeatLayout } = require('../utils/seatHelper');

const getAllScreens = async (theatreId) => {
  const query = theatreId ? { theatre: theatreId } : {};
  return Screen.find(query).populate('theatre', 'name location').sort({ screenName: 1 });
};

const getScreenById = async (id) => {
  const screen = await Screen.findById(id).populate('theatre', 'name location');
  if (!screen) {
    throw new AppError('Screen not found.', 404);
  }
  return screen;
};

const createScreen = async ({ theatre, screenName, rows, seatsPerRow, seatLayout }) => {
  const theatreExists = await Theatre.findById(theatre);
  if (!theatreExists) {
    throw new AppError('Theatre not found.', 404);
  }

  const finalLayout =
    Array.isArray(seatLayout) && seatLayout.length > 0
      ? seatLayout
      : generateSeatLayout(Number(rows) || 6, Number(seatsPerRow) || 10);

  return Screen.create({
    theatre,
    screenName,
    totalSeats: finalLayout.length,
    seatLayout: finalLayout,
  });
};

const updateScreen = async (id, updateData) => {
  const payload = { ...updateData };
  if (payload.rows || payload.seatsPerRow) {
    const layout = generateSeatLayout(
      Number(payload.rows) || 6,
      Number(payload.seatsPerRow) || 10
    );
    payload.seatLayout = layout;
    payload.totalSeats = layout.length;
    delete payload.rows;
    delete payload.seatsPerRow;
  } else if (Array.isArray(payload.seatLayout) && payload.seatLayout.length > 0) {
    payload.totalSeats = payload.seatLayout.length;
  }

  const screen = await Screen.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!screen) {
    throw new AppError('Screen not found.', 404);
  }
  return screen;
};

const deleteScreen = async (id) => {
  const screen = await Screen.findByIdAndDelete(id);
  if (!screen) {
    throw new AppError('Screen not found.', 404);
  }
  return screen;
};

module.exports = {
  getAllScreens,
  getScreenById,
  createScreen,
  updateScreen,
  deleteScreen,
};

