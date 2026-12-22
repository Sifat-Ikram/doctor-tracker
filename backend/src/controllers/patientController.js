const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { listPatients, DOCTOR_PUBLIC_FIELDS } = require('../services/patientService');

const assertDoctorExists = async (doctorId) => {
  const doctor = await Doctor.exists({ _id: doctorId });
  if (!doctor) throw new ApiError(422, 'Selected doctor does not exist');
};

// GET /api/patients
const getPatients = asyncHandler(async (req, res) => {
  const result = await listPatients(req.query);
  res.json({ success: true, ...result });
});

// GET /api/patients/:id
const getPatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id)
    .populate('doctor', DOCTOR_PUBLIC_FIELDS)
    .select('-__v')
    .lean();

  if (!patient) throw new ApiError(404, 'Patient not found');
  res.json({ success: true, data: patient });
});

// POST /api/patients
const createPatient = asyncHandler(async (req, res) => {
  const { name, age, gender, phone, email, condition, doctor } = req.body;

  await assertDoctorExists(doctor);

  const patient = await Patient.create({
    name,
    age,
    gender,
    phone,
    email,
    condition,
    doctor,
    status: 'Active',
  });

  const data = patient.toObject();
  delete data.__v;

  res.status(201).json({ success: true, message: 'Patient created successfully', data });
});

// PUT /api/patients/:id
// Saving with a doctor sets status to Active. Clearing the doctor sets it to Cancelled.
const updatePatient = asyncHandler(async (req, res) => {
  const { name, age, gender, phone, email, condition, doctor } = req.body;
  const doctorId = doctor || null;

  if (doctorId) await assertDoctorExists(doctorId);

  const patient = await Patient.findOneAndUpdate(
    { _id: req.params.id },
    {
      $set: {
        name,
        age,
        gender,
        phone,
        email,
        condition,
        doctor: doctorId,
        status: doctorId ? 'Active' : 'Cancelled',
      },
    },
    { returnDocument: "after", runValidators: true }
  )
    .populate('doctor', DOCTOR_PUBLIC_FIELDS)
    .select('-__v')
    .lean();

  if (!patient) throw new ApiError(404, 'Patient not found');

  res.json({ success: true, message: 'Patient updated successfully', data: patient });
});

// DELETE /api/patients/:id
const deletePatient = asyncHandler(async (req, res) => {
  const result = await Patient.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) throw new ApiError(404, 'Patient not found');

  res.json({ success: true, message: 'Patient deleted successfully' });
});

module.exports = { getPatients, getPatient, createPatient, updatePatient, deletePatient };
