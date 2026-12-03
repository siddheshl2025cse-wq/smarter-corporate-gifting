export const notFound = (_req, res) => res.status(404).json({ message: 'Route not found' });
export const errorHandler = (err, _req, res, _next) => {
  let status = err.status || 500;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) return res.status(409).json({ message: 'That record already exists' });
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Something went wrong' : err.message });
};
