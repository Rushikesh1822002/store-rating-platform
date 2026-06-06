const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.use(authenticate);

// Public reading to authenticated users
router.get('/', storeController.getStores);
router.get('/:id', storeController.getStoreById);

// Modification actions are restricted to ADMIN only
router.post('/', authorize('ADMIN'), storeController.createStore);
router.put('/:id', authorize('ADMIN'), storeController.updateStore);
router.delete('/:id', authorize('ADMIN'), storeController.deleteStore);

module.exports = router;
