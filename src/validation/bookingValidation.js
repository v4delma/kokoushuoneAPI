const { ValidationError } = require("../errors/AppError");

// Strict UTC timestamp with optional milliseconds.
const ISO_UTC_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

// Parses and validates an ISO 8601 UTC value, returning a Date.
function assertValidIsoUtc(value, fieldName) {
  if (typeof value !== "string" || !ISO_UTC_REGEX.test(value)) {
    throw new ValidationError(
      `${fieldName} must be an ISO 8601 UTC timestamp (e.g. 2026-02-01T10:00:00Z)`
    );
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ValidationError(`${fieldName} is not a valid date`);
  }
  return date;
}

// Validates payload and returns parsed Dates for business rules.
function validateBookingPayload(payload, nowMs) {
  if (!payload || typeof payload !== "object") {
    throw new ValidationError("Request body must be a JSON object");
  }

  const startDate = assertValidIsoUtc(payload.start, "start");
  const endDate = assertValidIsoUtc(payload.end, "end");

  const startMs = startDate.getTime();
  const endMs = endDate.getTime();

  if (startMs >= endMs) {
    throw new ValidationError("start must be before end");
  }

  // Reject if either boundary is in the past relative to server time.
  if (startMs < nowMs || endMs < nowMs) {
    throw new ValidationError("Bookings cannot start or end in the past");
  }

  if (payload.title !== undefined && typeof payload.title !== "string") {
    throw new ValidationError("title must be a string");
  }

  if (payload.bookedBy !== undefined && typeof payload.bookedBy !== "string") {
    throw new ValidationError("bookedBy must be a string");
  }

  return {
    startDate,
    endDate
  };
}

// Validates query string time range for availability searches.
function validateTimeRangeQuery(query, nowMs) {
  if (!query || typeof query !== "object") {
    throw new ValidationError("Query parameters are required");
  }

  const startDate = assertValidIsoUtc(query.start, "start");
  const endDate = assertValidIsoUtc(query.end, "end");

  const startMs = startDate.getTime();
  const endMs = endDate.getTime();

  if (startMs >= endMs) {
    throw new ValidationError("start must be before end");
  }

  if (startMs < nowMs || endMs < nowMs) {
    throw new ValidationError("Time range cannot be in the past");
  }

  return {
    startDate,
    endDate
  };
}

module.exports = {
  validateBookingPayload,
  validateTimeRangeQuery
};
