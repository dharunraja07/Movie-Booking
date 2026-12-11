const asyncHandler = require('../utils/asyncHandler');
const theatreService = require('../services/theatre.service');

const getAllTheatres = asyncHandler(async (req, res) => {
  const theatres = await theatreService.getAllTheatres(req.query);
  res.status(200).json({ success: true, count: theatres.length, data: theatres });
});

const getTheatreById = asyncHandler(async (req, res) => {
  const theatre = await theatreService.getTheatreById(req.params.id);
  res.status(200).json({ success: true, data: theatre });
});

const createTheatre = asyncHandler(async (req, res) => {
  const theatre = await theatreService.createTheatre(req.body);
  res.status(201).json({ success: true, message: 'Theatre created successfully.', data: theatre });
});

const updateTheatre = asyncHandler(async (req, res) => {
  const theatre = await theatreService.updateTheatre(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Theatre updated successfully.', data: theatre });
});

const deleteTheatre = asyncHandler(async (req, res) => {
  await theatreService.deleteTheatre(req.params.id);
  res.status(200).json({ success: true, message: 'Theatre deleted successfully.' });
});

module.exports = {
  getAllTheatres,
  getTheatreById,
  createTheatre,
  updateTheatre,
  deleteTheatre,
};

