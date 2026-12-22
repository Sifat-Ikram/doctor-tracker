const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const asyncHandler = require('../utils/asyncHandler');

const MONTHS_BACK = 5; // current month + 5 previous months = 6 bars on the line chart
const TOP_DOCTORS = 8;

function buildMonthBuckets(now) {
  const buckets = [];
  for (let i = MONTHS_BACK; i >= 0; i -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    buckets.push({
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      year: date.getUTCFullYear(),
      count: 0,
    });
  }
  return buckets;
}

// GET /api/dashboard
// Clean aggregation: one $facet pipeline on patients + two small queries, all in parallel.
const getDashboard = asyncHandler(async (_req, res) => {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const rangeStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - MONTHS_BACK, 1));

  const [doctorCount, patientFacets, recentPatients] = await Promise.all([
    Doctor.countDocuments(),
    Patient.aggregate([
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                active: { $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] } },
                cancelled: { $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] } },
                thisMonth: { $sum: { $cond: [{ $gte: ['$createdAt', monthStart] }, 1, 0] } },
              },
            },
          ],
          byCondition: [
            { $group: { _id: '$condition', count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
          ],
          byDoctor: [
            { $match: { doctor: { $ne: null } } },
            { $group: { _id: '$doctor', patients: { $sum: 1 } } },
            { $sort: { patients: -1, _id: 1 } },
            { $limit: TOP_DOCTORS },
            {
              $lookup: {
                from: 'doctors',
                localField: '_id',
                foreignField: '_id',
                as: 'doctor',
              },
            },
            { $unwind: '$doctor' },
            {
              $project: {
                _id: 0,
                id: '$_id',
                name: '$doctor.name',
                specialization: '$doctor.specialization',
                patients: 1,
              },
            },
          ],
          byMonth: [
            { $match: { createdAt: { $gte: rangeStart } } },
            {
              $group: {
                _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
        },
      },
    ]),
    Patient.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('doctor', 'name specialization')
      .select('name age gender condition status doctor createdAt')
      .lean(),
  ]);

  const facets = patientFacets[0] || {};
  const totals = facets.totals?.[0] || { total: 0, active: 0, cancelled: 0, thisMonth: 0 };

  const monthCounts = new Map((facets.byMonth || []).map((row) => [row._id, row.count]));
  const patientsByMonth = buildMonthBuckets(now).map((bucket) => ({
    month: bucket.label,
    year: bucket.year,
    count: monthCounts.get(bucket.key) || 0,
  }));

  const patientsPerDoctor = (facets.byDoctor || []).map((row) => ({
    id: String(row.id),
    name: row.name,
    specialization: row.specialization,
    patients: row.patients,
  }));

  const conditionBreakdown = (facets.byCondition || []).map((row) => ({
    condition: row._id,
    count: row.count,
  }));

  res.json({
    success: true,
    data: {
      totals: {
        doctors: doctorCount,
        patients: totals.total,
        activePatients: totals.active,
        cancelledPatients: totals.cancelled,
        patientsThisMonth: totals.thisMonth,
        averagePatientsPerDoctor: doctorCount
          ? Math.round((totals.total / doctorCount) * 10) / 10
          : 0,
      },
      patientsPerDoctor,
      patientsByMonth,
      conditionBreakdown,
      recentPatients,
    },
  });
});

module.exports = { getDashboard };
