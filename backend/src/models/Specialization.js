const mongoose = require('mongoose');

const specializationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      maxlength: 100,
    },
  },
  { timestamps: true }
);

specializationSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

module.exports = mongoose.model('Specialization', specializationSchema);
