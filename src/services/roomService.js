const { ROOMS } = require("../config/rooms");
const { validateTimeRangeQuery } = require("../validation/bookingValidation");

// Business logic for room information.
class RoomService {
  constructor(repository) {
    this.repository = repository;
  }

  // Returns the full list of rooms and metadata.
  listRooms() {
    return ROOMS;
  }

  // Returns rooms that have no overlapping bookings in the given time range.
  listAvailableRooms(query, nowMs = Date.now()) {
    const { startDate, endDate } = validateTimeRangeQuery(query, nowMs);
    const startMs = startDate.getTime();
    const endMs = endDate.getTime();

    return ROOMS.filter((room) => {
      const bookings = this.repository.getByRoom(room.id);
      for (const booking of bookings) {
        const existingStart = Date.parse(booking.start);
        const existingEnd = Date.parse(booking.end);
        if (startMs < existingEnd && endMs > existingStart) {
          return false;
        }
      }
      return true;
    });
  }
}

module.exports = {
  RoomService
};
