const Theatre = require('../models/Theatre');
const AppError = require('../utils/AppError');

const getAllTheatres = async (filters = {}) => {
  const query = {};
  if (filters.location) {
    query.location = { $regex: filters.location, $options: 'i' };
  }
  return Theatre.find(query).sort({ name: 1 });
};

const getTheatreById = async (id) => {
  const theatre = await Theatre.findById(id);
  if (!theatre) {
    throw new AppError('Theatre not found.', 404);
  }
  return theatre;
};

const createTheatre = async (theatreData) => {
  return Theatre.create(theatreData);
};

const updateTheatre = async (id, updateData) => {
  const theatre = await Theatre.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
  if (!theatre) {
    throw new AppError('Theatre not found.', 404);
  }
  return theatre;
};

const deleteTheatre = async (id) => {
  const theatre = await Theatre.findByIdAndDelete(id);
  if (!theatre) {
    throw new AppError('Theatre not found.', 404);
  }
  return theatre;
};

module.exports = {
  getAllTheatres,
  getTheatreById,
  createTheatre,
  updateTheatre,
  deleteTheatre,
};

