const express = require('express');
const { createUser, getUser, getCurrentUser } = require('../controllers/userController');
const { validateUser } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/', validateUser, createUser);

// Protected routes
router.get('/me', authenticateToken, getCurrentUser);
router.get('/:id', getUser);

module.exports = router;
