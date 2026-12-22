const { body, query } = require('express-validator');
const mongoose = require('mongoose');
const { GENDERS, PATIENT_CONDITIONS, PATIENT_STATUSES } = require('../constants');
const {
  requiredString,
  emailField,
  phoneField,
  listQueryValidators,
  mongoIdParam,
} = require('./fields');

const toNullableId = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text === '' || text === 'null' || text === 'undefined' ? null : text;
};

// doctorRequired = true  -> patient must have a doctor (create from Patients page)
// doctorRequired = false -> doctor is optional / can be cleared (update, or add under a doctor route)
const patientBodyValidators = ({ doctorRequired = true } = {}) => {
  const validators = [
    requiredString('name', 'Patient name', 100),
    body('age')
      .exists({ values: 'null' })
      .withMessage('Age is required')
      .bail()
      .notEmpty()
      .withMessage('Age is required')
      .bail()
      .isInt({ min: 0, max: 120 })
      .withMessage('Age must be a whole number between 0 and 120')
      .bail()
      .toInt(),
    body('gender')
      .exists({ values: 'null' })
      .withMessage('Gender is required')
      .bail()
      .isIn(GENDERS)
      .withMessage(`Gender must be one of: ${GENDERS.join(', ')}`),
    phoneField('phone', 'Phone'),
    emailField('email', 'Email'),
    body('condition')
      .exists({ values: 'null' })
      .withMessage('Condition is required')
      .bail()
      .isIn(PATIENT_CONDITIONS)
      .withMessage(`Condition must be one of: ${PATIENT_CONDITIONS.join(', ')}`),
  ];

  if (doctorRequired) {
    validators.push(
      body('doctor')
        .exists({ values: 'null' })
        .withMessage('Please select a doctor')
        .bail()
        .isMongoId()
        .withMessage('Please select a valid doctor')
    );
  } else {
    validators.push(
      body('doctor')
        .customSanitizer(toNullableId)
        .optional({ values: 'null' })
        .isMongoId()
        .withMessage('Please select a valid doctor')
    );
  }

  return validators;
};

const listPatientsValidators = [
  ...listQueryValidators,
  query('condition')
    .optional({ values: 'falsy' })
    .isIn(PATIENT_CONDITIONS)
    .withMessage(`condition must be one of: ${PATIENT_CONDITIONS.join(', ')}`),
  query('status')
    .optional({ values: 'falsy' })
    .isIn(PATIENT_STATUSES)
    .withMessage(`status must be one of: ${PATIENT_STATUSES.join(', ')}`),
  query('gender')
    .optional({ values: 'falsy' })
    .isIn(GENDERS)
    .withMessage(`gender must be one of: ${GENDERS.join(', ')}`),
  query('doctor')
    .optional({ values: 'falsy' })
    .custom((value) => value === 'unassigned' || mongoose.isValidObjectId(String(value)))
    .withMessage('doctor must be a valid doctor id or "unassigned"'),
];

const patientIdValidator = [mongoIdParam('id', 'patient id')];

module.exports = { patientBodyValidators, listPatientsValidators, patientIdValidator };
