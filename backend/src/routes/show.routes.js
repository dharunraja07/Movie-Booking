const express = require('express');
const showController = require('../controllers/show.controller');
const protect = require('../middleware/auth.middleware');
const authorizeAdmin = require('../middleware/admin.middleware');

const router = express.Router();

router.get('/', showController.getShows);
router.get('/:showId/seats', showController.getShowSeats);
router.get('/:id', showController.getShowById);
router.post('/', protect, authorizeAdmin, showController.createShow);
router.put('/:id', protect, authorizeAdmin, showController.updateShow);
router.delete('/:id', protect, authorizeAdmin, showController.deleteShow);

module.exports = router;

