const express = require('express');
const movieController = require('../controllers/movie.controller');
const protect = require('../middleware/auth.middleware');
const authorizeAdmin = require('../middleware/admin.middleware');

const router = express.Router();

router.get('/', movieController.getAllMovies);
router.get('/:id', movieController.getMovieById);
router.post('/', protect, authorizeAdmin, movieController.createMovie);
router.put('/:id', protect, authorizeAdmin, movieController.updateMovie);
router.delete('/:id', protect, authorizeAdmin, movieController.deleteMovie);

module.exports = router;

