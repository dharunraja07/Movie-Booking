const asyncHandler = require('../utils/asyncHandler');
const showService = require('../services/show.service');

const getShows = asyncHandler(async (req, res) => {
  const shows = await showService.getShows(req.query);
  res.status(200).json({ success: true, count: shows.length, data: shows });
});

const getShowById = asyncHandler(async (req, res) => {
  const show = await showService.getShowById(req.params.id);
  res.status(200).json({ success: true, data: show });
});

const getShowSeats = asyncHandler(async (req, res) => {
  const result = await showService.getShowSeats(req.params.showId);
  res.status(200).json({ success: true, data: result });
});

const createShow = asyncHandler(async (req, res) => {
  const show = await showService.createShow(req.body);
  res.status(201).json({ success: true, message: 'Show created successfully.', data: show });
});

const updateShow = asyncHandler(async (req, res) => {
  const show = await showService.updateShow(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Show updated successfully.', data: show });
});

const deleteShow = asyncHandler(async (req, res) => {
  await showService.deleteShow(req.params.id);
  res.status(200).json({ success: true, message: 'Show deleted successfully.' });
});

module.exports = {
  getShows,
  getShowById,
  getShowSeats,
  createShow,
  updateShow,
  deleteShow,
};

