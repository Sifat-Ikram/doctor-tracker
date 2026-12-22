const { body, param, query } = require('express-validator');
const { SORT_OPTIONS } = require('../constants');

const requiredString = (field, label, max) =>
  body(field)
    .exists({ values: 'null' })
    .withMessage(`${label} is required`)
    .bail()
    .isString()
    .withMessage(`${label} must be text`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`${label} is required`)
    .bail()
    .isLength({ max })
    .withMessage(`${label} must be at most ${max} characters`);

const emailField = (field, label) =>
  body(field)
    .exists({ values: 'null' })
    .withMessage(`${label} is required`)
    .bail()
    .isString()
    .withMessage(`${label} must be text`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`${label} is required`)
    .bail()
    .isEmail()
    .withMessage('Enter a valid email address')
    .bail()
    .toLowerCase()
    .isLength({ max: 150 })
    .withMessage(`${label} must be at most 150 characters`);

const phoneField = (field, label) =>
  body(field)
    .exists({ values: 'null' })
    .withMessage(`${label} is required`)
    .bail()
    .isString()
    .withMessage(`${label} must be text`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`${label} is required`)
    .bail()
    .matches(/^\+?[0-9][0-9\s\-()]{6,19}$/)
    .withMessage('Enter a valid phone number (7 to 20 digits, may start with +)');

// Shared list query validators (pagination, dates, sort).
const listQueryValidators = [
  query('page').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('page must be a positive number'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100'),
  query('search')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('search must be text')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('search must be at most 100 characters'),
  query('from')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('from must be a valid date (YYYY-MM-DD)'),
  query('to')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('to must be a valid date (YYYY-MM-DD)'),
  query('sort')
    .optional({ values: 'falsy' })
    .isIn(SORT_OPTIONS)
    .withMessage(`sort must be one of: ${SORT_OPTIONS.join(', ')}`),
];

const mongoIdParam = (name, label = 'id') =>
  param(name).isMongoId().withMessage(`Invalid ${label}`);

module.exports = { requiredString, emailField, phoneField, listQueryValidators, mongoIdParam };
