const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Attaches req.artistProfile for the currently authenticated artist user.
const loadOwnArtistProfile = asyncHandler(async (req, res, next) => {
  const profile = await prisma.artistProfile.findUnique({ where: { userId: req.user.id } });
  if (!profile) throw new ApiError(404, 'Artist profile not found');
  req.artistProfile = profile;
  next();
});

// Like loadOwnArtistProfile, but only applies to ARTIST users; others pass through untouched.
const maybeLoadOwnArtistProfile = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'ARTIST') return next();
  req.artistProfile = await prisma.artistProfile.findUnique({ where: { userId: req.user.id } });
  next();
});

module.exports = { loadOwnArtistProfile, maybeLoadOwnArtistProfile };
