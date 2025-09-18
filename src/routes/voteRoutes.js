const express = require('express');
const { submitVote, getPollResults } = require('../controllers/voteController');
const { validateVote } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/results/:pollId', getPollResults);

// Protected routes
router.post('/', authenticateToken, validateVote, submitVote);

module.exports = router;
