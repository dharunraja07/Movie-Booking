const express = require('express');
const adminController = require('../controllers/admin.controller');
const protect = require('../middleware/auth.middleware');
const authorizeAdmin = require('../middleware/admin.middleware');

const router = express.Router();

router.use(protect, authorizeAdmin);

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);

module.exports = router;

