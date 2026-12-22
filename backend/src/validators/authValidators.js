const { body } = require('express-validator');

const loginValidators = [
  body('email')
    .exists({ values: 'null' })
    .withMessage('Email is required')
    .bail()
    .isString()
    .withMessage('Email must be text')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .bail()
    .isEmail()
    .withMessage('Enter a valid email address')
    .bail()
    .toLowerCase(),
  body('password')
    .exists({ values: 'null' })
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be text')
    .bail()
    .notEmpty()
    .withMessage('Password is required')
    .bail()
    .isLength({ max: 200 })
    .withMessage('Password is too long'),
];

module.exports = { loginValidators };
