const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Specialization = require('../models/Specialization');
const { DOCTOR_SPECIALIZATIONS } = require('../constants');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  escapeRegex,
  parsePagination,
  buildPagination,
  buildDateRange,
  getSort,
  isNameSort,
  NAME_SORT_COLLATION,
} = require('../utils/query');
const { listPatients, DOCTOR_PUBLIC_FIELDS } = require('../services/patientService');

const DEFAULT_SPECIALIZATION_KEYS = new Set(DOCTOR_SPECIALIZATIONS.map((item) => item.toLowerCase()));

// Fixed options first (in the given order), then custom or already used values. Duplicates are ignored.
const mergeSpecializations = (extra = []) => {
  const seen = new Set();
  const result = [];
  for (const item of [...DOCTOR_SPECIALIZATIONS, ...extra]) {
    const value = typeof item === 'string' ? item.trim() : '';
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
};

// Keeps a custom specialization option permanently in the database so it stays in the dropdown.
const ensureSpecialization = async (rawName) => {
  const name = String(rawName || '').trim();
  if (!name || DEFAULT_SPECIALIZATION_KEYS.has(name.toLowerCase())) return name;

  const rx = new RegExp(`^${escapeRegex(name)}$`, 'i');
  const existing = await Specialization.findOne({ name: rx }).select('name').lean();
  if (existing) return existing.name;

  try {
    await Specialization.create({ name });
    return name;
  } catch (error) {
    if (error?.code === 11000) {
      const row = await Specialization.findOne({ name: rx }).select('name').lean();
      return row?.name || name;
    }
    throw error;
  }
};

const countPatientsByDoctor = async (doctorIds) => {
  if (!doctorIds.length) return new Map();

  const rows = await Patient.aggregate([
    { $match: { doctor: { $in: doctorIds } } },
    {
      $group: {
        _id: '$doctor',
        total: { $sum: 1 },
        active: { $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] } },
      },
    },
  ]);

  return new Map(rows.map((row) => [String(row._id), row]));
};

// GET /api/doctors
const listDoctors = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};

  const search = (req.query.search || '').trim();
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { specialization: rx }, { hospital: rx }, { email: rx }, { phone: rx }];
  }

  if (req.query.specialization) {
    filter.specialization = new RegExp(`^${escapeRegex(req.query.specialization.trim())}$`, 'i');
  }
  if (req.query.hospital) {
    filter.hospital = new RegExp(`^${escapeRegex(req.query.hospital.trim())}$`, 'i');
  }

  const createdAt = buildDateRange(req.query.from, req.query.to);
  if (createdAt) filter.createdAt = createdAt;

  const sort = { ...getSort(req.query.sort), _id: 1 };

  const findQuery = Doctor.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .select('-__v')
    .lean();
  if (isNameSort(req.query.sort)) findQuery.collation(NAME_SORT_COLLATION);

  const [doctors, total] = await Promise.all([findQuery, Doctor.countDocuments(filter)]);

  // One grouped query for patient counts of the doctors on this page only.
  const countMap = await countPatientsByDoctor(doctors.map((doctor) => doctor._id));

  const data = doctors.map((doctor) => {
    const counts = countMap.get(String(doctor._id));
    return {
      ...doctor,
      patientCount: counts?.total ?? 0,
      activePatientCount: counts?.active ?? 0,
    };
  });

  res.json({ success: true, data, pagination: buildPagination(page, limit, total) });
});

// GET /api/doctors/meta -> filter options + lightweight doctor list for selects
const getDoctorMeta = asyncHandler(async (_req, res) => {
  const [usedSpecializations, customSpecializations, hospitals, doctors] = await Promise.all([
    Doctor.distinct('specialization'),
    Specialization.find().select('name').lean(),
    Doctor.distinct('hospital'),
    Doctor.find()
      .select('name specialization hospital')
      .sort({ name: 1 })
      .collation(NAME_SORT_COLLATION)
      .lean(),
  ]);

  const clean = (list) => [...new Set(list.filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const extraSpecializations = [
    ...customSpecializations.map((item) => item.name),
    ...usedSpecializations,
  ].sort((a, b) => a.localeCompare(b));

  res.json({
    success: true,
    data: {
      specializations: mergeSpecializations(extraSpecializations),
      hospitals: clean(hospitals),
      doctors: doctors.map((doctor) => ({
        _id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
        hospital: doctor.hospital,
      })),
    },
  });
});

// POST /api/doctors/specializations -> save a custom option so every dropdown shows it
const addSpecialization = asyncHandler(async (req, res) => {
  const name = await ensureSpecialization(req.body.name);

  res.status(201).json({
    success: true,
    message: 'Specialization added successfully',
    data: { name },
  });
});

// GET /api/doctors/:id
const getDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).select('-__v').lean();
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  const [patientCount, activePatientCount] = await Promise.all([
    Patient.countDocuments({ doctor: doctor._id }),
    Patient.countDocuments({ doctor: doctor._id, status: 'Active' }),
  ]);

  res.json({ success: true, data: { ...doctor, patientCount, activePatientCount } });
});

// POST /api/doctors
const createDoctor = asyncHandler(async (req, res) => {
  const { name, specialization, hospital, phone, email } = req.body;

  const duplicate = await Doctor.exists({ email });
  if (duplicate) throw new ApiError(409, 'A doctor with this email already exists');

  await ensureSpecialization(specialization);
  const doctor = await Doctor.create({ name, specialization, hospital, phone, email });
  const data = doctor.toObject();
  delete data.__v;

  res.status(201).json({ success: true, message: 'Doctor created successfully', data });
});

// PUT /api/doctors/:id
const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  const { name, specialization, hospital, phone, email } = req.body;

  if (email && email !== doctor.email) {
    const duplicate = await Doctor.exists({ email, _id: { $ne: doctor._id } });
    if (duplicate) throw new ApiError(409, 'A doctor with this email already exists');
  }

  await ensureSpecialization(specialization);

  doctor.name = name;
  doctor.specialization = specialization;
  doctor.hospital = hospital;
  doctor.phone = phone;
  doctor.email = email;
  await doctor.save();

  const data = doctor.toObject();
  delete data.__v;

  res.json({ success: true, message: 'Doctor updated successfully', data });
});

// DELETE /api/doctors/:id
// Patients of this doctor stay in the database: doctor becomes empty and status becomes Cancelled.
const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  const result = await Patient.updateMany(
    { doctor: doctor._id },
    { $set: { doctor: null, status: 'Cancelled' } }
  );

  await doctor.deleteOne();

  const cancelledPatients = result.modifiedCount || 0;
  res.json({
    success: true,
    message:
      cancelledPatients > 0
        ? `Doctor deleted. ${cancelledPatients} patient(s) moved to Cancelled.`
        : 'Doctor deleted successfully',
    data: { id: doctor._id, cancelledPatients },
  });
});

// GET /api/doctors/:id/patients
const listDoctorPatients = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).select('_id').lean();
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  // baseFilter locks the doctor so the query param cannot override it.
  const result = await listPatients(req.query, { doctor: doctor._id });
  res.json({ success: true, ...result });
});

// POST /api/doctors/:id/patients
const addDoctorPatient = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).select('_id').lean();
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  const { name, age, gender, phone, email, condition } = req.body;

  const patient = await Patient.create({
    name,
    age,
    gender,
    phone,
    email,
    condition,
    doctor: doctor._id,
    status: 'Active',
  });

  const data = await Patient.findById(patient._id)
    .populate('doctor', DOCTOR_PUBLIC_FIELDS)
    .select('-__v')
    .lean();

  res.status(201).json({ success: true, message: 'Patient added successfully', data });
});

// DELETE /api/doctors/:id/patients/:patientId
const removeDoctorPatient = asyncHandler(async (req, res) => {
  const result = await Patient.deleteOne({ _id: req.params.patientId, doctor: req.params.id });
  if (!result.deletedCount) throw new ApiError(404, 'Patient not found for this doctor');

  res.json({ success: true, message: 'Patient deleted successfully' });
});

module.exports = {
  listDoctors,
  getDoctorMeta,
  addSpecialization,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  listDoctorPatients,
  addDoctorPatient,
  removeDoctorPatient,
};
