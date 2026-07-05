const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const recomputeArtistRating = async (tx, artistProfileId) => {
  const agg = await tx.review.aggregate({
    where: { artistProfileId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await tx.artistProfile.update({
    where: { id: artistProfileId },
    data: {
      averageRating: agg._avg.rating || 0,
      reviewCount: agg._count.rating,
    },
  });
};

const createReview = asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body;
  const numericRating = Number(rating);

  if (!bookingId || !numericRating || numericRating < 1 || numericRating > 5) {
    throw new ApiError(400, 'bookingId and a rating between 1 and 5 are required');
  }

  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { review: true } });
  if (!booking || booking.customerId !== req.user.id) {
    throw new ApiError(404, 'Booking not found');
  }
  if (booking.status !== 'COMPLETED') {
    throw new ApiError(409, 'You can only review completed bookings');
  }
  if (booking.review) {
    throw new ApiError(409, 'This booking has already been reviewed');
  }

  const review = await prisma.$transaction(async (tx) => {
    const created = await tx.review.create({
      data: {
        bookingId,
        customerId: req.user.id,
        artistProfileId: booking.artistProfileId,
        rating: numericRating,
        comment,
      },
    });
    await recomputeArtistRating(tx, booking.artistProfileId);
    return created;
  });

  res.status(201).json({ review });
});

const listArtistReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { artistProfileId: req.params.artistId },
    include: { customer: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ reviews });
});

module.exports = { createReview, listArtistReviews };
