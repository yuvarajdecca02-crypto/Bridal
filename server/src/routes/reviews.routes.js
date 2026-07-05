const { Router } = require('express');
const reviewController = require('../controllers/review.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = Router();

router.post('/', requireAuth, requireRole('CUSTOMER'), reviewController.createReview);
router.get('/artist/:artistId', reviewController.listArtistReviews);

module.exports = router;
