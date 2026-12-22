const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      maxlength: 100,
    },
    hospital: { type: String, required: [true, 'Hospital is required'], trim: true, maxlength: 150 },
    phone: { type: String, required: [true, 'Phone is required'], trim: true, maxlength: 25 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 150,
    },
  },
  { timestamps: true }
);

// Indexes chosen for the list, search, filter and sort patterns of GET /api/doctors.
doctorSchema.index({ createdAt: -1 });
doctorSchema.index({ specialization: 1, createdAt: -1 });
doctorSchema.index({ hospital: 1, createdAt: -1 });
doctorSchema.index({ name: 1 }, { collation: { locale: 'en', strength: 2 } });

module.exports = mongoose.model('Doctor', doctorSchema);
