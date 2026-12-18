export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Not found' });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'ZodError') {
    return res.status(400).json({
      error: err.issues?.[0]?.message || 'Invalid input data.',
      issues: err.issues,
    });
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ error: `A record with this ${field} already exists.` });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier.' });
  }
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Image is too large (max 2.5 MB).' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large.' });
  }

  console.error('[server error]', err);
  return res.status(err?.status || 500).json({
    error: err?.expose ? err.message : 'Something went wrong on the server.',
  });
}
