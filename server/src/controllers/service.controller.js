const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listMyServices = asyncHandler(async (req, res) => {
  const services = await prisma.service.findMany({
    where: { artistProfileId: req.artistProfile.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ services });
});

const createService = asyncHandler(async (req, res) => {
  const { name, description, price, durationMinutes } = req.body;
  if (!name || price === undefined || !durationMinutes) {
    throw new ApiError(400, 'name, price and durationMinutes are required');
  }

  const service = await prisma.service.create({
    data: {
      artistProfileId: req.artistProfile.id,
      name,
      description,
      price,
      durationMinutes: Number(durationMinutes),
    },
  });

  res.status(201).json({ service });
});

const updateService = asyncHandler(async (req, res) => {
  const existing = await prisma.service.findUnique({ where: { id: req.params.serviceId } });
  if (!existing || existing.artistProfileId !== req.artistProfile.id) {
    throw new ApiError(404, 'Service not found');
  }

  const { name, description, price, durationMinutes, isActive } = req.body;

  const service = await prisma.service.update({
    where: { id: existing.id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(price !== undefined ? { price } : {}),
      ...(durationMinutes !== undefined ? { durationMinutes: Number(durationMinutes) } : {}),
      ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
    },
  });

  res.json({ service });
});

const deleteService = asyncHandler(async (req, res) => {
  const existing = await prisma.service.findUnique({ where: { id: req.params.serviceId } });
  if (!existing || existing.artistProfileId !== req.artistProfile.id) {
    throw new ApiError(404, 'Service not found');
  }
  await prisma.service.delete({ where: { id: existing.id } });
  res.status(204).send();
});

module.exports = { listMyServices, createService, updateService, deleteService };
