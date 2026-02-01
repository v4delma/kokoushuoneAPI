// Controller for HTTP request/response mapping around rooms.
class RoomsController {
  constructor(service) {
    this.service = service;

    // Bind handlers so they can be passed directly to Express.
    this.listRooms = this.listRooms.bind(this);
    this.listAvailableRooms = this.listAvailableRooms.bind(this);
  }

  // GET /rooms
  listRooms(req, res, next) {
    try {
      const rooms = this.service.listRooms();
      res.status(200).json(rooms);
    } catch (err) {
      next(err);
    }
  }

  // GET /rooms/available?start=...&end=...
  listAvailableRooms(req, res, next) {
    try {
      const rooms = this.service.listAvailableRooms(req.query);
      res.status(200).json(rooms);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = {
  RoomsController
};
