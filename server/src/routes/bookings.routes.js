const { Router } = require('express');
const bookingController = require('../controllers/booking.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const { loadOwnArtistProfile, maybeLoadOwnArtistProfile } = require('../middleware/loadArtistProfile');

const router = Router();

router.post('/', requireAuth, requireRole('CUSTOMER'), bookingController.createBooking);
router.get('/mine', requireAuth, requireRole('CUSTOMER'), bookingController.listMyBookings);
router.get('/artist', requireAuth, requireRole('ARTIST'), loadOwnArtistProfile, bookingController.listArtistBookings);
router.patch('/:id/status', requireAuth, maybeLoadOwnArtistProfile, bookingController.updateBookingStatus);

module.exports = router;
