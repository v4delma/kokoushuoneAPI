// Controller for HTTP request/response mapping around bookings.
class BookingsController {
  constructor(service) {
    this.service = service;

    // Bind handlers so they can be passed directly to Express.
    this.createBooking = this.createBooking.bind(this);
    this.listBookings = this.listBookings.bind(this);
    this.deleteBooking = this.deleteBooking.bind(this);
  }

  // POST /rooms/:roomId/bookings
  createBooking(req, res, next) {
    try {
      const booking = this.service.createBooking(
        req.params.roomId,
        req.body
      );
      res.status(201).json(booking);
    } catch (err) {
      next(err);
    }
  }

  // GET /rooms/:roomId/bookings
  listBookings(req, res, next) {
    try {
      const bookings = this.service.listBookings(req.params.roomId);
      res.status(200).json(bookings);
    } catch (err) {
      next(err);
    }
  }

  // DELETE /rooms/:roomId/bookings/:bookingId
  deleteBooking(req, res, next) {
    try {
      this.service.deleteBooking(req.params.roomId, req.params.bookingId);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

module.exports = {
  BookingsController
};
