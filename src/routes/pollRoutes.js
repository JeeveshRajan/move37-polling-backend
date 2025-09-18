const express = require('express');
const { createPoll, getPoll, getAllPolls, updatePoll } = require('../controllers/pollController');
const { validatePoll } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getAllPolls);
router.get('/:id', getPoll);

// Protected routes
router.post('/', authenticateToken, validatePoll, createPoll);
router.patch('/:id', authenticateToken, updatePoll);

module.exports = router;
