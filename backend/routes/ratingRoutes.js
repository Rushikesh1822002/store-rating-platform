const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.use(authenticate);

// Submit and Update ratings are restricted to USER role
router.post('/', authorize('USER'), ratingController.submitRating);
router.put('/:id', authorize('USER'), ratingController.updateRating);

// Get ratings for a store
router.get('/store/:storeId', ratingController.getRatingsByStoreId);

module.exports = router;
