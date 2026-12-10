function sendSuccess(res, data, { statusCode = 200, message = 'Success' } = {}) {
  res.status(statusCode).json({ error: false, statusCode, message, data: data ?? null });
}

function sendError(res, statusCode, message, data = null) {
  res.status(statusCode).json({ error: true, statusCode, message, data });
}

module.exports = { sendSuccess, sendError };
