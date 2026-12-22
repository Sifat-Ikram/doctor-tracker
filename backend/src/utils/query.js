const ApiError = require('./ApiError');

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name_asc: { name: 1 },
  name_desc: { name: -1 },
};

// Escape characters that have a special meaning in a RegExp.
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parsePagination(query) {
  const rawPage = parseInt(query.page, 10);
  const rawLimit = parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit)
    ? Math.min(Math.max(rawLimit, 1), MAX_LIMIT)
    : DEFAULT_LIMIT;

  return { page, limit, skip: (page - 1) * limit };
}

function buildPagination(page, limit, total) {
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function parseDateBoundary(value, endOfDay) {
  const text = String(value).trim();
  if (DATE_ONLY.test(text)) {
    return new Date(`${text}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`);
  }
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) {
    throw new ApiError(422, 'Invalid date filter');
  }
  return date;
}

// Returns a MongoDB date range filter, or null when no dates are given.
function buildDateRange(from, to) {
  if (!from && !to) return null;

  const range = {};
  if (from) range.$gte = parseDateBoundary(from, false);
  if (to) range.$lte = parseDateBoundary(to, true);

  if (range.$gte && range.$lte && range.$gte > range.$lte) {
    throw new ApiError(422, '"From" date must be before or equal to "To" date');
  }

  return range;
}

function getSort(sortKey) {
  return SORTS[sortKey] || SORTS.newest;
}

function isNameSort(sortKey) {
  return sortKey === 'name_asc' || sortKey === 'name_desc';
}

module.exports = {
  escapeRegex,
  parsePagination,
  buildPagination,
  buildDateRange,
  getSort,
  isNameSort,
  NAME_SORT_COLLATION: { locale: 'en', strength: 2 },
  MAX_LIMIT,
};
