const express = require('express');
const { createBookingsRouter } = require('./routes/bookings');
const { BookingsController } = require('./controllers/bookingsController');
const { BookingService } = require('./services/bookingService');
const {
  InMemoryBookingRepository,
} = require('./repositories/bookingRepository');
const { errorHandler } = require('./middleware/errorHandler');
const { logger } = require('./middleware/logger');

// Wires middleware, routes, and error handling.
function createApp() {
  const app = express();

  app.use(express.json());
  app.use(logger);

  // Compose dependencies for the bookings module.
  const repository = new InMemoryBookingRepository();
  const service = new BookingService(repository);
  const controller = new BookingsController(service);

  app.use(createBookingsRouter(controller));

  // Fallback for unknown routes.
  app.use((req, res) => {
    res.status(404).json({ error: 'NOT_FOUND', message: 'Route not found' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};
