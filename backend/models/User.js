const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 60,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    faculty: {
      type: String,
      trim: true,
      default: '',
    },
    academicYear: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    semester: {
      type: String,
      enum: ['', 'Semester 1', 'Semester 2'],
      default: '',
    },
    studentId: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
