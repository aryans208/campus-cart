// Operational error: something we expect can go wrong (bad input, not found, forbidden).
// The error handler sends these messages to the client; anything else becomes a generic 500.
export default class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
