const { AppError } = require("../errors/AppError");

// Centralized error formatter for API responses.
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    error: "INTERNAL_ERROR",
    message: "Unexpected error"
  });
}

module.exports = {
  errorHandler
};
