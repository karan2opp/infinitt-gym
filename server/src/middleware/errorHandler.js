export function notFound(_req, res) {
  res.status(404).json({ error: 'Not found' })
}

// Four arguments is what tells Express this is the error handler.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' })

  const status = err.status ?? err.statusCode
  if (status && status < 500) return res.status(status).json({ error: err.message })

  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
}
