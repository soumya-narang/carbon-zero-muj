const mongoose = require('mongoose');

const activityEntrySchema = new mongoose.Schema({
  reportingPeriod: { type: String, required: true }, // YYYY-MM
  fiscalYear: { type: String, required: true, default: '2026-27' },
  scope: { type: String, enum: ['scope_1', 'scope_2', 'scope_3'], required: true },
  subCategory: { type: String, required: true },
  inputKey: { type: String, required: true },
  value: { type: Number, required: true },
  unit: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  factorUsed: {
    factorKey: String,
    value: Number,
    unit: String
  },
  calculatedCo2eKg: { type: Number, default: 0 },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  department: { type: String, required: true },
  status: { type: String, enum: ['DRAFT', 'SUBMITTED', 'APPROVED'], default: 'APPROVED' }
}, { timestamps: true });

activityEntrySchema.index({ fiscalYear: 1, scope: 1, reportingPeriod: 1 });

module.exports = mongoose.model('ActivityEntry', activityEntrySchema);