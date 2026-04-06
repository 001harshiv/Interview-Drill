const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true }, // Firebase UID
  email: { type: String, required: true, unique: true },
  name: { type: String },
  age: { type: Number },
  phoneNumber: { type: String },
  // Education Track
  degree: { type: String },
  year: { type: String },
  specialization: { type: String },
  graduationYear: { type: Number },
  // Career Track
  type: { type: String, enum: ['fresher', 'experienced'], default: 'fresher' },
  aimingRole: { type: String },
  aimingCompany: { type: String },
  currentDesignation: { type: String },
  domain: { type: String },
  otherRequirements: { type: String },
  
  isOnboarded: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
