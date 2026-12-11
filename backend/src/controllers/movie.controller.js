const asyncHandler = require('../utils/asyncHandler');
const movieService = require('../services/movie.service');

const getAllMovies = asyncHandler(async (req, res) => {
  const movies = await movieService.getAllMovies(req.query);
  res.status(200).json({ success: true, count: movies.length, data: movies });
});

const getMovieById = asyncHandler(async (req, res) => {
  const movie = await movieService.getMovieById(req.params.id);
  res.status(200).json({ success: true, data: movie });
});

const createMovie = asyncHandler(async (req, res) => {
  const movie = await movieService.createMovie(req.body);
  res.status(201).json({ success: true, message: 'Movie created successfully.', data: movie });
});

const updateMovie = asyncHandler(async (req, res) => {
  const movie = await movieService.updateMovie(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Movie updated successfully.', data: movie });
});

const deleteMovie = asyncHandler(async (req, res) => {
  await movieService.deleteMovie(req.params.id);
  res.status(200).json({ success: true, message: 'Movie deleted successfully.' });
});

module.exports = {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};

