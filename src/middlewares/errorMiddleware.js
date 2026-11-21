function errorHandler(err, req, res, _next) {
  const status = err.statusCode || 500;
  const message =
    status >= 500
      ? 'Error interno del servidor. Intente nuevamente o contacte al administrador.'
      : err.message;

  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[ERROR]', err);
  }

  return res.status(status).json({
    error: message,
    detalles: err.details || undefined
  });
}

module.exports = errorHandler;