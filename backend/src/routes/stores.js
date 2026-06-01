const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { getStores, submitRating } = require('../controllers/storeController');

router.use(authenticate, authorize('user'));

router.get('/', getStores);

router.post('/:storeId/ratings', [
  body('rating')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5'),
  validate,
], submitRating);

module.exports = router;
