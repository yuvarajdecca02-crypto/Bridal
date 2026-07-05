const { Router } = require('express');
const artistController = require('../controllers/artist.controller');
const serviceController = require('../controllers/service.controller');
const availabilityController = require('../controllers/availability.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const { loadOwnArtistProfile } = require('../middleware/loadArtistProfile');

const router = Router();

const artistOnly = [requireAuth, requireRole('ARTIST'), loadOwnArtistProfile];

// Public
router.get('/', artistController.listArtists);
router.get('/:id', artistController.getArtist);

// Own profile management (artist role)
router.get('/me/profile', requireAuth, requireRole('ARTIST'), artistController.getMyProfile);
router.patch('/me/profile', ...artistOnly, artistController.updateMyProfile);

router.post('/me/portfolio', ...artistOnly, artistController.addPortfolioImage);
router.delete('/me/portfolio/:imageId', ...artistOnly, artistController.deletePortfolioImage);

router.get('/me/services', ...artistOnly, serviceController.listMyServices);
router.post('/me/services', ...artistOnly, serviceController.createService);
router.patch('/me/services/:serviceId', ...artistOnly, serviceController.updateService);
router.delete('/me/services/:serviceId', ...artistOnly, serviceController.deleteService);

router.get('/me/availability', ...artistOnly, availabilityController.listMyAvailability);
router.post('/me/availability', ...artistOnly, availabilityController.createAvailability);
router.delete('/me/availability/:slotId', ...artistOnly, availabilityController.deleteAvailability);

module.exports = router;
