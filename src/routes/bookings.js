const express = require("express");

// Builds bookings router with injected controller.
function createBookingsRouter(controller) {
  const router = express.Router();

  // Routes map directly to controller handlers.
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
