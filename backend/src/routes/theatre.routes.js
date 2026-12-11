const express = require('express');
const theatreController = require('../controllers/theatre.controller');
const protect = require('../middleware/auth.middleware');
const authorizeAdmin = require('../middleware/admin.middleware');

const router = express.Router();

router.get('/', theatreController.getAllTheatres);
router.get('/:id', theatreController.getTheatreById);
router.post('/', protect, authorizeAdmin, theatreController.createTheatre);
router.put('/:id', protect, authorizeAdmin, theatreController.updateTheatre);
router.delete('/:id', protect, authorizeAdmin, theatreController.deleteTheatre);

module.exports = router;

