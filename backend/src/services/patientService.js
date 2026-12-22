const Patient = require('../models/Patient');
const {
  escapeRegex,
  parsePagination,
  buildPagination,
  buildDateRange,
  getSort,
  isNameSort,
  NAME_SORT_COLLATION,
} = require('../utils/query');

const DOCTOR_PUBLIC_FIELDS = 'name specialization hospital';

// Builds the MongoDB filter from validated list query params.
// baseFilter lets a caller lock a field (for example doctor = <id>).
function buildPatientFilter(query, baseFilter = {}) {
  const filter = { ...baseFilter };

  const search = (query.search || '').trim();
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }

  if (query.condition) filter.condition = query.condition;
  if (query.status) filter.status = query.status;
  if (query.gender) filter.gender = query.gender;

  if (!baseFilter.doctor) {
    if (query.doctor === 'unassigned') filter.doctor = null;
    else if (query.doctor) filter.doctor = query.doctor;
  }

  const createdAt = buildDateRange(query.from, query.to);
  if (createdAt) filter.createdAt = createdAt;

  return filter;
}

// Shared list query for GET /api/patients and GET /api/doctors/:id/patients.
async function listPatients(query, baseFilter = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildPatientFilter(query, baseFilter);
  const sort = { ...getSort(query.sort), _id: 1 };

  const findQuery = Patient.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .populate('doctor', DOCTOR_PUBLIC_FIELDS)
    .select('-__v')
    .lean();

  if (isNameSort(query.sort)) findQuery.collation(NAME_SORT_COLLATION);

  // Count and page run in parallel.
  const [patients, total] = await Promise.all([findQuery, Patient.countDocuments(filter)]);

  return { data: patients, pagination: buildPagination(page, limit, total) };
}

module.exports = { listPatients, buildPatientFilter, DOCTOR_PUBLIC_FIELDS };
