const mongoose = require('mongoose');

const emissionFactorSchema = new mongoose.Schema({
  factorKey: { type: String, required: true, unique: true },
  scope: { type: String, enum: ['scope_1', 'scope_2', 'scope_3'], required: true },
  category: { type: String, required: true },
  unit: { type: String, required: true },
  value: { type: Number, required: true },
  source: { type: String, required: true },
  effectiveYear: { type: Number, default: 2026 },
  isPlaceholder: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('EmissionFactor', emissionFactorSchema);