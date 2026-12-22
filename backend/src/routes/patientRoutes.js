const express = require('express');
const validate = require('../middleware/validate');
const { listPatientsValidators, patientBodyValidators, patientIdValidator } = require('../validators/patientValidators');
const {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
} = require('../controllers/patientController');

const router = express.Router();

router.get('/', listPatientsValidators, validate, getPatients);
router.get('/:id', patientIdValidator, validate, getPatient);
router.post('/', patientBodyValidators({ doctorRequired: true }), validate, createPatient);
router.put('/:id', patientIdValidator, patientBodyValidators({ doctorRequired: false }), validate, updatePatient);
router.delete('/:id', patientIdValidator, validate, deletePatient);

module.exports = router;
