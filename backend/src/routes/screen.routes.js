const express = require('express');
const screenController = require('../controllers/screen.controller');
const protect = require('../middleware/auth.middleware');
const authorizeAdmin = require('../middleware/admin.middleware');

const router = express.Router();

router.get('/', screenController.getAllScreens);
router.get('/:id', screenController.getScreenById);
router.post('/', protect, authorizeAdmin, screenController.createScreen);
router.put('/:id', protect, authorizeAdmin, screenController.updateScreen);
router.delete('/:id', protect, authorizeAdmin, screenController.deleteScreen);

module.exports = router;

