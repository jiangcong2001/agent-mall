const crypto = require('crypto');

function generateOrderNo() {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const time = now.toTimeString().slice(0, 8).replace(/:/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${date}${time}${rand}`;
}

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function paginate(query, page = 1, pageSize = 20) {
  const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(pageSize);
  const limit = Math.min(100, Math.max(1, parseInt(pageSize)));
  return query.skip(skip).limit(limit);
}

module.exports = { generateOrderNo, formatDate, paginate };
