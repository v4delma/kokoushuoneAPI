const express = require("express");

function createBookingsRouter(controller) {
  const router = express.Router();

  router.post("/rooms/:roomId/bookings", controller.createBooking);
  router.get("/rooms/:roomId/bookings", controller.listBookings);
  router.delete(
    "/rooms/:roomId/bookings/:bookingId",
    controller.deleteBooking
  );

  return router;
}

module.exports = {
  createBookingsRouter
};
