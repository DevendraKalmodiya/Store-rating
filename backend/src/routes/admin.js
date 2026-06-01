const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  getDashboard, getUsers, getUserById, createUser, getStores, createStore,
} = require('../controllers/adminController');

router.use(authenticate, authorize('admin'));

const passwordRules = () =>
  body('password')
    .isLength({ min: 8, max: 16 }).withMessage('Password must be 8-16 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[^a-zA-Z0-9]/).withMessage('Password must contain at least one special character');

router.get('/dashboard', getDashboard);

router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/users', [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
  body('email').isEmail().withMessage('Invalid email format'),
  passwordRules(),
  body('address').optional().isLength({ max: 400 }).withMessage('Address max 400 characters'),
  body('role').isIn(['admin', 'user', 'store_owner']).withMessage('Invalid role'),
  validate,
], createUser);

router.get('/stores', getStores);
router.post('/stores', [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
  body('email').isEmail().withMessage('Invalid email format'),
  body('address').optional().isLength({ max: 400 }).withMessage('Address max 400 characters'),
  body('owner_id').optional().isInt().withMessage('owner_id must be an integer'),
  validate,
], createStore);

module.exports = router;
