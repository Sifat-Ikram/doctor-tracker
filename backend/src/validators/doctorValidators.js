const { query } = require('express-validator');
const {
  requiredString,
  emailField,
  phoneField,
  listQueryValidators,
  mongoIdParam,
} = require('./fields');

const doctorBodyValidators = [
  requiredString('name', 'Name', 100),
  requiredString('specialization', 'Specialization', 100),
  requiredString('hospital', 'Hospital', 150),
  phoneField('phone', 'Phone'),
  emailField('email', 'Email'),
];

const listDoctorsValidators = [
  ...listQueryValidators,
  query('specialization')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('specialization must be text')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('specialization must be at most 100 characters'),
  query('hospital')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('hospital must be text')
    .bail()
    .trim()
    .isLength({ max: 150 })
    .withMessage('hospital must be at most 150 characters'),
];

const specializationBodyValidators = [requiredString('name', 'Specialization', 100)];

const doctorIdValidator = [mongoIdParam('id', 'doctor id')];

const doctorPatientIdValidator = [mongoIdParam('id', 'doctor id'), mongoIdParam('patientId', 'patient id')];

module.exports = {
  doctorBodyValidators,
  specializationBodyValidators,
  listDoctorsValidators,
  doctorIdValidator,
  doctorPatientIdValidator,
};
