const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const bookingInclude = {
  service: true,
  slot: true,
  artistProfile: { include: { user: { select: { id: true, name: true } } } },
  customer: { select: { id: true, name: true, email: true, phone: true } },
  review: true,
};

const createBooking = asyncHandler(async (req, res) => {
  const { artistProfileId, serviceId, slotId, notes } = req.body;
  if (!artistProfileId || !serviceId || !slotId) {
    throw new ApiError(400, 'artistProfileId, serviceId and slotId are required');
  }

  const [service, slot] = await Promise.all([
    prisma.service.findUnique({ where: { id: serviceId } }),
    prisma.availabilitySlot.findUnique({ where: { id: slotId } }),
  ]);

  if (!service || service.artistProfileId !== artistProfileId || !service.isActive) {
    throw new ApiError(400, 'Invalid service for this artist');
  }
  if (!slot || slot.artistProfileId !== artistProfileId) {
    throw new ApiError(400, 'Invalid availability slot for this artist');
  }
  if (slot.isBooked) throw new ApiError(409, 'This slot has already been booked');

  const booking = await prisma.$transaction(async (tx) => {
    const freshSlot = await tx.availabilitySlot.findUnique({ where: { id: slotId } });
    if (!freshSlot || freshSlot.isBooked) {
      throw new ApiError(409, 'This slot has already been booked');
    }

    await tx.availabilitySlot.update({ where: { id: slotId }, data: { isBooked: true } });

    return tx.booking.create({
      data: {
        customerId: req.user.id,
        artistProfileId,
        serviceId,
        slotId,
        notes,
      },
      include: bookingInclude,
    });
  });

  res.status(201).json({ booking });
});

const listMyBookings = asyncHandler(async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { customerId: req.user.id },
    include: bookingInclude,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ bookings });
});

const listArtistBookings = asyncHandler(async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { artistProfileId: req.artistProfile.id },
    include: bookingInclude,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ bookings });
});

const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['CONFIRMED', 'CANCELLED', 'COMPLETED'];
  if (!validStatuses.includes(status)) throw new ApiError(400, 'Invalid status');

  const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
  if (!booking) throw new ApiError(404, 'Booking not found');

  const isOwningArtist = req.user.role === 'ARTIST' && req.artistProfile && booking.artistProfileId === req.artistProfile.id;
  const isOwningCustomer = req.user.role === 'CUSTOMER' && booking.customerId === req.user.id;

  if (!isOwningArtist && !isOwningCustomer) {
    throw new ApiError(403, 'You do not have permission to update this booking');
  }
  if (isOwningCustomer && status !== 'CANCELLED') {
    throw new ApiError(403, 'Customers may only cancel a booking');
  }
  if (booking.status === 'CANCELLED' || booking.status === 'COMPLETED') {
    throw new ApiError(409, 'This booking can no longer be updated');
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (status === 'CANCELLED') {
      await tx.availabilitySlot.update({ where: { id: booking.slotId }, data: { isBooked: false } });
    }
    return tx.booking.update({
      where: { id: booking.id },
      data: { status },
      include: bookingInclude,
    });
  });

  res.json({ booking: updated });
});

module.exports = { createBooking, listMyBookings, listArtistBookings, updateBookingStatus };
