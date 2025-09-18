const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

const validateUser = [
  body('name').trim().isLength({ min: 1 }).withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidationErrors
];

const validatePoll = [
  body('question').trim().isLength({ min: 1 }).withMessage('Question is required'),
  body('options').isArray({ min: 2 }).withMessage('At least 2 options are required'),
  body('options.*.text').trim().isLength({ min: 1 }).withMessage('Option text cannot be empty'),
  handleValidationErrors
];

const validateVote = [
  // Accept Prisma CUID (non-UUID). Basic check: non-empty string.
  body('pollOptionId')
    .isString()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Valid poll option ID is required'),
  handleValidationErrors
];

module.exports = {
  validateUser,
  validatePoll,
  validateVote,
  handleValidationErrors
};
