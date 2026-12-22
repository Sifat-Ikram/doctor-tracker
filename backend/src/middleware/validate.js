const { validationResult } = require('express-validator');

// Turns express-validator errors into a clean 422 response.
function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((error) => ({
    field: error.path,
    message: error.msg,
  }));

  return res.status(422).json({
    success: false,
    message: errors[0].message,
    errors,
  });
}

module.exports = validate;
