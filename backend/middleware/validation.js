// Validation middleware for API requests

const { body, validationResult } = require('express-validator');

// Custom validation middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Message validation
const validateMessage = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be between 1 and 1000 characters'),
  
  body('userId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('User ID cannot be empty if provided'),
  
  body('userProfile')
    .optional()
    .isObject()
    .withMessage('User profile must be an object'),
  
  handleValidationErrors
];

// User profile validation
const validateUserProfile = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Location must be between 2 and 100 characters'),
  
  body('district')
    .isIn([
      'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki',
      'Ernakulam', 'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'
    ]),
  
  body('phoneNumber')
    .optional()
    .isMobilePhone('en-IN')
    .withMessage('Please provide a valid Indian phone number'),
  
  body('farmSize')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Farm size must be a positive number'),
  
  body('crops')
    .isArray({ min: 1 })
    .withMessage('At least one crop must be selected'),
  
  body('crops.*')
    .trim()
    .notEmpty()
    .withMessage('Crop name cannot be empty'),
  
  body('season')
    .optional()
    .isIn(['Summer', 'Monsoon', 'Winter'])
    .withMessage('Please select a valid season'),
  
  body('experience')
    .optional()
    .isIn(['New', 'Beginner', 'Intermediate', 'Experienced'])
    .withMessage('Please select a valid experience level'),
  
  body('preferredLanguage')
    .optional()
    .isIn(['english', 'malayalam'])
    .withMessage('Language must be either english or malayalam'),
  
  handleValidationErrors
];

// Feedback validation
const validateFeedback = [
  body('messageId')
    .notEmpty()
    .withMessage('Message ID is required')
    .isMongoId()
    .withMessage('Message ID must be a valid MongoDB ObjectId'),
  
  body('feedbackType')
    .isIn(['positive', 'negative'])
    .withMessage('Feedback type must be either positive or negative'),
  
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment must not exceed 500 characters'),
  
  body('category')
    .optional()
    .isIn(['accuracy', 'helpfulness', 'language', 'speed', 'other'])
    .withMessage('Invalid feedback category'),
  
  handleValidationErrors
];

// Escalation validation
const validateEscalation = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required for escalation')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Message must be between 10 and 1000 characters'),
  
  body('userProfile')
    .isObject()
    .withMessage('User profile is required for escalation'),
  
  body('userProfile.name')
    .trim()
    .notEmpty()
    .withMessage('User name is required'),
  
  body('userProfile.location')
    .trim()
    .notEmpty()
    .withMessage('User location is required'),
  
  body('userProfile.district')
    .trim()
    .notEmpty()
    .withMessage('User district is required'),
  
  handleValidationErrors
];

// File upload validation
const validateImageUpload = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      status: 'error',
      message: 'Image file is required'
    });
  }

  // Check file type
  if (!req.file.mimetype.startsWith('image/')) {
    return res.status(400).json({
      status: 'error',
      message: 'File must be an image'
    });
  }

  // Check file size (5MB limit)
  if (req.file.size > 5 * 1024 * 1024) {
    return res.status(400).json({
      status: 'error',
      message: 'Image file size must be less than 5MB'
    });
  }

  next();
};

// MongoDB ObjectId validation
const validateObjectId = (paramName) => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        status: 'error',
        message: `Invalid ${paramName} format`
      });
    }
    next();
  };
};

// Sanitize input to prevent XSS
const sanitizeInput = (req, res, next) => {
  const sanitizeString = (str) => {
    if (typeof str !== 'string') return str;
    return str
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      .trim();
  };

  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = sanitizeString(obj[key]);
      } else if (typeof obj[key] === 'object') {
        obj[key] = sanitizeObject(obj[key]);
      }
    }
    return obj;
  };

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  next();
};

module.exports = {
  validateMessage,
  validateUserProfile,
  validateFeedback,
  validateEscalation,
  validateImageUpload,
  validateObjectId,
  sanitizeInput,
  handleValidationErrors
};