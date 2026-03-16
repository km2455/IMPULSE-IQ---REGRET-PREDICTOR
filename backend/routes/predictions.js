const express    = require('express');
const { body, validationResult } = require('express-validator');
const Prediction = require('../models/Prediction');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All prediction routes are protected
router.use(protect);

// ── GET /api/predictions ── (all predictions for logged-in user)
router.get('/', async (req, res) => {
  try {
    const predictions = await Prediction.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ predictions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/predictions ── (save a new prediction)
router.post('/', [
  body('category').notEmpty(),
  body('price').isNumeric(),
  body('mood').notEmpty(),
  body('sleep').isNumeric(),
  body('impulseScore').isNumeric(),
  body('day').notEmpty(),
  body('trigger').notEmpty(),
  body('risk').isNumeric(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const prediction = await Prediction.create({
      user: req.user._id,
      ...req.body,
    });
    res.status(201).json({ prediction });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/predictions/:id ── (single prediction)
router.get('/:id', async (req, res) => {
  try {
    const prediction = await Prediction.findOne({ _id: req.params.id, user: req.user._id });
    if (!prediction) return res.status(404).json({ message: 'Prediction not found' });
    res.json({ prediction });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PUT /api/predictions/:id/recheck ── (update outcome + tags + notes after recheck)
router.put('/:id/recheck', async (req, res) => {
  try {
    const prediction = await Prediction.findOne({ _id: req.params.id, user: req.user._id });
    if (!prediction) return res.status(404).json({ message: 'Prediction not found' });

    const { outcome, notes, tags } = req.body;
    if (outcome) prediction.outcome = outcome;
    if (notes)   prediction.notes   = notes;
    if (tags)    prediction.tags    = tags;
    prediction.recheckSent = true;
    prediction.recheckDate = new Date();

    await prediction.save();
    res.json({ prediction });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/predictions/stats/summary ── (dashboard stats)
router.get('/stats/summary', async (req, res) => {
  try {
    const predictions = await Prediction.find({ user: req.user._id });
    const total    = predictions.length;
    const avgRisk  = total ? Math.round(predictions.reduce((s, p) => s + p.risk, 0) / total) : 0;
    const regrets  = predictions.filter(p => p.outcome === 'Regret').length;
    const regretRate = total ? Math.round((regrets / total) * 100) + '%' : '0%';
    const byCategory = predictions.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});
    res.json({ total, avgRisk, regretRate, byCategory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
