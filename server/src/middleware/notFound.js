'use strict';

/**
 * 404 Not Found handler.
 *
 * Mounted AFTER all valid routes.
 * Any request that reaches here matched no route.
 */
function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
    code:    'ROUTE_NOT_FOUND',
  });
}

module.exports = notFound;
