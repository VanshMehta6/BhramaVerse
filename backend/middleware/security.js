// Strip Mongo operator injection ($-prefixed or dotted keys) from user input.
const clean = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) delete obj[key];
    else clean(obj[key]);
  }
  return obj;
};
const sanitize = (req, res, next) => {
  clean(req.body); clean(req.query); clean(req.params);
  next();
};
module.exports = { sanitize };
