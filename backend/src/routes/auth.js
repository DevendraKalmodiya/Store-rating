const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { register, login, updatePassword, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const passwordRules = () =>
  body('password')
    .isLength({ min: 8, max: 16 }).withMessage('Password must be 8-16 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[^a-zA-Z0-9]/).withMessage('Password must contain at least one special character');

router.post('/register', [
  body('name')
    .isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
  body('email').isEmail().withMessage('Invalid email format'),
  passwordRules(),
  body('address').optional().isLength({ max: 400 }).withMessage('Address max 400 characters'),
  validate,
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Invalid email format'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
], login);

router.put('/password', authenticate, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  passwordRules().withMessage('New password must meet requirements').bail().optional(),
  body('newPassword')
    .isLength({ min: 8, max: 16 }).withMessage('Password must be 8-16 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[^a-zA-Z0-9]/).withMessage('Password must contain at least one special character'),
  validate,
], updatePassword);

router.get('/me', authenticate, getMe);

module.exports = router;
