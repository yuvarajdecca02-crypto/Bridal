const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const publicArtistSelect = {
  id: true,
  bio: true,
  city: true,
  experienceYears: true,
  coverImageUrl: true,
  averageRating: true,
  reviewCount: true,
  createdAt: true,
  user: { select: { id: true, name: true } },
};

const listArtists = asyncHandler(async (req, res) => {
  const { city, q, page = '1', pageSize = '12' } = req.query;

  const where = {
    isPublished: true,
    ...(city ? { city: { equals: String(city), mode: 'insensitive' } } : {}),
    ...(q
      ? {
          OR: [
            { bio: { contains: String(q), mode: 'insensitive' } },
            { user: { name: { contains: String(q), mode: 'insensitive' } } },
            { services: { some: { name: { contains: String(q), mode: 'insensitive' } } } },
          ],
        }
      : {}),
  };

  const take = Math.min(Number(pageSize) || 12, 50);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

  const [artists, total] = await Promise.all([
    prisma.artistProfile.findMany({
      where,
      select: publicArtistSelect,
      orderBy: { averageRating: 'desc' },
      take,
      skip,
    }),
    prisma.artistProfile.count({ where }),
  ]);

  res.json({ artists, total, page: Number(page) || 1, pageSize: take });
});

const getArtist = asyncHandler(async (req, res) => {
  const artist = await prisma.artistProfile.findFirst({
    where: { id: req.params.id, isPublished: true },
    include: {
      user: { select: { id: true, name: true } },
      portfolioImages: true,
      services: { where: { isActive: true } },
      availability: {
        where: { isBooked: false, date: { gte: new Date(new Date().toDateString()) } },
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: { customer: { select: { id: true, name: true } } },
      },
    },
  });

  if (!artist) throw new ApiError(404, 'Artist not found');
  res.json({ artist });
});

const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await prisma.artistProfile.findUnique({
    where: { userId: req.user.id },
    include: { portfolioImages: true, services: true, availability: true },
  });
  if (!profile) throw new ApiError(404, 'Artist profile not found');
  res.json({ artist: profile });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const { bio, city, experienceYears, coverImageUrl, isPublished } = req.body;

  const updated = await prisma.artistProfile.update({
    where: { id: req.artistProfile.id },
    data: {
      ...(bio !== undefined ? { bio } : {}),
      ...(city !== undefined ? { city } : {}),
      ...(experienceYears !== undefined ? { experienceYears: Number(experienceYears) } : {}),
      ...(coverImageUrl !== undefined ? { coverImageUrl } : {}),
      ...(isPublished !== undefined ? { isPublished: Boolean(isPublished) } : {}),
    },
  });

  res.json({ artist: updated });
});

const addPortfolioImage = asyncHandler(async (req, res) => {
  const { url, caption } = req.body;
  if (!url) throw new ApiError(400, 'url is required');

  const image = await prisma.portfolioImage.create({
    data: { artistProfileId: req.artistProfile.id, url, caption },
  });

  res.status(201).json({ image });
});

const deletePortfolioImage = asyncHandler(async (req, res) => {
  const image = await prisma.portfolioImage.findUnique({ where: { id: req.params.imageId } });
  if (!image || image.artistProfileId !== req.artistProfile.id) {
    throw new ApiError(404, 'Portfolio image not found');
  }
  await prisma.portfolioImage.delete({ where: { id: image.id } });
  res.status(204).send();
});

module.exports = {
  listArtists,
  getArtist,
  getMyProfile,
  updateMyProfile,
  addPortfolioImage,
  deletePortfolioImage,
};
