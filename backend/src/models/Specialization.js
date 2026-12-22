const mongoose = require('mongoose');

// Every specialization option shown in the app. Inserted manually or added by the admin.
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

// One entry per specialization, ignoring upper/lower case.
specializationSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

module.exports = mongoose.model('Specialization', specializationSchema);
