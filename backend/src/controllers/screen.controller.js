const asyncHandler = require('../utils/asyncHandler');
const screenService = require('../services/screen.service');

const getAllScreens = asyncHandler(async (req, res) => {
  const screens = await screenService.getAllScreens(req.query.theatre);
  res.status(200).json({ success: true, count: screens.length, data: screens });
});

const getScreenById = asyncHandler(async (req, res) => {
  const screen = await screenService.getScreenById(req.params.id);
  res.status(200).json({ success: true, data: screen });
});

const createScreen = asyncHandler(async (req, res) => {
  const screen = await screenService.createScreen(req.body);
  res.status(201).json({ success: true, message: 'Screen created successfully.', data: screen });
});

const updateScreen = asyncHandler(async (req, res) => {
  const screen = await screenService.updateScreen(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Screen updated successfully.', data: screen });
});

const deleteScreen = asyncHandler(async (req, res) => {
  await screenService.deleteScreen(req.params.id);
  res.status(200).json({ success: true, message: 'Screen deleted successfully.' });
});

module.exports = {
  getAllScreens,
  getScreenById,
  createScreen,
  updateScreen,
  deleteScreen,
};

