const Movie = require('../models/Movie');
const AppError = require('../utils/AppError');

const getAllMovies = async (filters = {}) => {
  const query = {};

  if (filters.status) {
    query.status = filters.status;
  }
  if (filters.genre) {
    query.genre = { $regex: filters.genre, $options: 'i' };
  }
  if (filters.language) {
    query.language = { $regex: filters.language, $options: 'i' };
  }
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { genre: { $regex: filters.search, $options: 'i' } },
      { language: { $regex: filters.search, $options: 'i' } },
    ];
  }

  return Movie.find(query).sort({ releaseDate: -1 });
};

const getMovieById = async (id) => {
  const movie = await Movie.findById(id);
  if (!movie) {
    throw new AppError('Movie not found.', 404);
  }
  return movie;
};

const createMovie = async (movieData) => {
  return Movie.create(movieData);
};

const updateMovie = async (id, updateData) => {
  const movie = await Movie.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
  if (!movie) {
    throw new AppError('Movie not found.', 404);
  }
  return movie;
};

const deleteMovie = async (id) => {
  const movie = await Movie.findByIdAndDelete(id);
  if (!movie) {
    throw new AppError('Movie not found.', 404);
  }
  return movie;
};

module.exports = {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};

