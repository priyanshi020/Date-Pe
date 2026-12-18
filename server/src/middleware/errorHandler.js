import { HttpError } from '../utils/HttpError.js';

export function notFoundHandler(req, res, next) {
  next(new HttpError(404, `Not found: ${req.method} ${req.originalUrl}`));
}

// Express recognises an error handler by its four parameters, so `next` must stay.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  // body-parser errors carry their own status (for example 413 when the photo is too large)
  const status = error.status ?? error.statusCode ?? 500;
  const message = status >= 500 ? 'Something went wrong on the server.' : error.message;

  if (status >= 500) console.error(error);
  res.status(status).json({ error: message });
}
