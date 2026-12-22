const mongoose = require('mongoose');
const { GENDERS, PATIENT_CONDITIONS, PATIENT_STATUSES } = require('../constants');

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [0, 'Age must be 0 or more'],
      max: [120, 'Age must be 120 or less'],
    },
    gender: { type: String, required: [true, 'Gender is required'], enum: GENDERS },
    phone: { type: String, required: [true, 'Phone is required'], trim: true, maxlength: 25 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      maxlength: 150,
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      enum: PATIENT_CONDITIONS,
    },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null, index: true },
    status: { type: String, enum: PATIENT_STATUSES, default: 'Active' },
  },
  { timestamps: true }
);

patientSchema.index({ createdAt: -1 });
patientSchema.index({ doctor: 1, createdAt: -1 });
patientSchema.index({ condition: 1, status: 1, createdAt: -1 });
patientSchema.index({ status: 1, createdAt: -1 });
patientSchema.index({ gender: 1, createdAt: -1 });
patientSchema.index({ name: 1 }, { collation: { locale: 'en', strength: 2 } });

module.exports = mongoose.model('Patient', patientSchema);
