// 404 for any route that did not match
export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Global error handler: must be registered LAST. No stack traces in responses.
export function errorHandler(err, req, res, next) {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let message = "Internal server error";

  if (err.name === "ValidationError") {
    status = 400;
    message =
      Object.values(err.errors || {})
        .map((error) => error.message)
        .join(", ") || "Validation failed";
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.code === 11000) {
    status = 409;
    message = "Duplicate value: that record already exists";
  }

  return res.status(status).json({ success: false, message });
}