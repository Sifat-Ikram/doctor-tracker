const express = require('express');
const validate = require('../middleware/validate');
const {
  doctorBodyValidators,
  specializationBodyValidators,
  listDoctorsValidators,
  doctorIdValidator,
  doctorPatientIdValidator,
} = require('../validators/doctorValidators');
const { patientBodyValidators, listPatientsValidators } = require('../validators/patientValidators');
const {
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
} = require('../controllers/doctorController');

const router = express.Router();

router.get('/', listDoctorsValidators, validate, listDoctors);
router.get('/meta', getDoctorMeta);
router.post('/specializations', specializationBodyValidators, validate, addSpecialization);
router.post('/', doctorBodyValidators, validate, createDoctor);

router.get('/:id', doctorIdValidator, validate, getDoctor);
router.put('/:id', doctorIdValidator, doctorBodyValidators, validate, updateDoctor);
router.delete('/:id', doctorIdValidator, validate, deleteDoctor);

// Patients under a specific doctor
router.get('/:id/patients', doctorIdValidator, listPatientsValidators, validate, listDoctorPatients);
router.post(
  '/:id/patients',
  doctorIdValidator,
  patientBodyValidators({ doctorRequired: false }),
  validate,
  addDoctorPatient
);
router.delete('/:id/patients/:patientId', doctorPatientIdValidator, validate, removeDoctorPatient);

module.exports = router;
