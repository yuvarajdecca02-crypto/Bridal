const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listMyAvailability = asyncHandler(async (req, res) => {
  const slots = await prisma.availabilitySlot.findMany({
    where: { artistProfileId: req.artistProfile.id },
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
  });
  res.json({ slots });
});

const createAvailability = asyncHandler(async (req, res) => {
  const { date, startTime, endTime } = req.body;
  if (!date || !startTime || !endTime) {
    throw new ApiError(400, 'date, startTime and endTime are required');
  }

  const existing = await prisma.availabilitySlot.findUnique({
    where: {
      artistProfileId_date_startTime: {
        artistProfileId: req.artistProfile.id,
        date: new Date(date),
        startTime,
      },
    },
  });
  if (existing) throw new ApiError(409, 'A slot already exists for this date and start time');

  const slot = await prisma.availabilitySlot.create({
    data: { artistProfileId: req.artistProfile.id, date: new Date(date), startTime, endTime },
  });

  res.status(201).json({ slot });
});

const deleteAvailability = asyncHandler(async (req, res) => {
  const existing = await prisma.availabilitySlot.findUnique({ where: { id: req.params.slotId } });
  if (!existing || existing.artistProfileId !== req.artistProfile.id) {
    throw new ApiError(404, 'Availability slot not found');
  }
  if (existing.isBooked) throw new ApiError(409, 'Cannot delete a slot that is already booked');

  await prisma.availabilitySlot.delete({ where: { id: existing.id } });
  res.status(204).send();
});

module.exports = { listMyAvailability, createAvailability, deleteAvailability };
