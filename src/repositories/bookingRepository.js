class InMemoryBookingRepository {
  constructor() {
    this.store = new Map(); // Map<roomId, Booking[]>
  }

  getByRoom(roomId) {
    return this.store.get(roomId) || [];
  }

  add(booking) {
    const roomId = booking.roomId;
    const list = this.getByRoom(roomId).slice();

    // Keep list sorted by start time for predictable ordering.
    let insertIndex = list.length;
    for (let i = 0; i < list.length; i += 1) {
      if (booking.start < list[i].start) {
        insertIndex = i;
        break;
      }
    }
    list.splice(insertIndex, 0, booking);
    this.store.set(roomId, list);

    return booking;
  }

  remove(roomId, bookingId) {
    const list = this.getByRoom(roomId);
    const index = list.findIndex((b) => b.id === bookingId);
    if (index === -1) {
      return false;
    }
    const next = list.slice();
    next.splice(index, 1);
    this.store.set(roomId, next);
    return true;
  }
}

module.exports = {
  InMemoryBookingRepository,
};
