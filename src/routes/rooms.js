const express = require("express");

// Builds rooms router with injected controller.
function createRoomsRouter(controller) {
  const router = express.Router();

  // Routes map directly to controller handlers.
  router.get("/rooms/available", controller.listAvailableRooms);
  router.get("/rooms", controller.listRooms);

  return router;
}

module.exports = {
  createRoomsRouter
};
