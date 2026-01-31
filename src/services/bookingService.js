const { randomUUID } = require("crypto");
const {
  ConflictError,
  NotFoundError
} = require("../errors/AppError");
const { validateBookingPayload } = require("../validation/bookingValidation");
const { ALLOWED_ROOMS } = require("../config/rooms");

// Business logic for booking operations.
class BookingService {
  constructor(repository) {
    this.repository = repository;
  }

  // Returns bookings for a room (sorted in repository).
  listBookings(roomId) {
    if (!ALLOWED_ROOMS.includes(roomId)) {
      throw new NotFoundError("Room not found");
    }
    return this.repository.getByRoom(roomId);
  }

  // Creates a booking with validation + overlap detection.
  createBooking(roomId, payload, nowMs = Date.now()) {
    if (!ALLOWED_ROOMS.includes(roomId)) {
      throw new NotFoundError("Room not found");
    }
    const { startDate, endDate } = validateBookingPayload(payload, nowMs);
    const startMs = startDate.getTime();
    const endMs = endDate.getTime();

    const existing = this.repository.getByRoom(roomId);

    // Overlap rule: newStart < existingEnd AND newEnd > existingStart
    for (const booking of existing) {
      const existingStart = Date.parse(booking.start);
      const existingEnd = Date.parse(booking.end);
      if (startMs < existingEnd && endMs > existingStart) {
        throw new ConflictError("Booking overlaps with an existing booking");
      }
    }

    const newBooking = {
      id: randomUUID(),
      roomId,
      start: startDate.toISOString(),
      end: endDate.toISOString(),
      title: payload.title || "",
      bookedBy: payload.bookedBy || "",
      createdAt: new Date(nowMs).toISOString()
    };

    return this.repository.add(newBooking);
  }

  // Deletes booking by id or throws NotFoundError.
  deleteBooking(roomId, bookingId) {
    if (!ALLOWED_ROOMS.includes(roomId)) {
      throw new NotFoundError("Room not found");
    }
    const removed = this.repository.remove(roomId, bookingId);
    if (!removed) {
      throw new NotFoundError("Booking not found");
    }
  }
}

module.exports = {
  BookingService
};
