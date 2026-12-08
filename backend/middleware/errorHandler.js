// 404 for any route that did not match
export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Global error handler: must be registered LAST. No stack traces in responses.
export function errorHandler(err, req, res, next) {
  // Keep the full error in server logs, never in the HTTP response.
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let message = "Internal server error";
  let errors;

  if (err.name === "ValidationError") {
    status = 400;
    message = "Validation failed";
    errors = Object.values(err.errors || {}).map((error) => error.message);
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.code === 11000) {
    status = 409;
    const duplicateField =
      Object.keys(err.keyValue || {})[0] ||
      Object.keys(err.keyPattern || {})[0];
    if (duplicateField === "email") {
      message = "Email is already registered";
    } else if (duplicateField) {
      message = `${duplicateField} is already in use`;
    } else {
      message = "A record with this value already exists";
    }
  }

  const response = { success: false, message };
  if (errors) {
    response.errors = errors;
  }
  return res.status(status).json(response);
}