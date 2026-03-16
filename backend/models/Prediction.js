const mongoose = require('mongoose');

const PredictionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category:     { type: String, required: true },
  price:        { type: Number, required: true },
  mood:         { type: String, required: true },
  sleep:        { type: Number, required: true },
  impulseScore: { type: Number, required: true },
  day:          { type: String, required: true },
  trigger:      { type: String, required: true },
  risk:         { type: Number, required: true },
  regretPct:    { type: String },
  advice:       { type: String },
  outcome:      { type: String, default: null },   // filled after recheck
  notes:        { type: String, default: '' },
  tags:         { type: [String], default: [] },
  recheckSent:  { type: Boolean, default: false },
  recheckDate:  { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Prediction', PredictionSchema);
