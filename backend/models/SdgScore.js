const mongoose = require('mongoose');

const sdgScoreSchema = new mongoose.Schema({
  sdgNumber: { type: Number, required: true },
  sdgTitle: { type: String, required: true },
  fiscalYear: { type: String, required: true, default: '2026-27' },
  score: { type: Number, required: true },
  ugcComplianceChecks: {
    plasticFreeCampus: { type: Boolean, default: true },
    ledLightingCoveragePct: { type: Number, default: 90 },
    wasteSegregation3R: { type: Boolean, default: true }
  }
}, { timestamps: true });

module.exports = mongoose.model('SdgScore', sdgScoreSchema);