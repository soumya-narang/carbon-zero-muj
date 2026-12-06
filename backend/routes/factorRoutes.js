const express = require('express');
const EmissionFactor = require('../models/EmissionFactor');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  const factors = await EmissionFactor.find().sort({ scope: 1, factorKey: 1 });
  res.json({ count: factors.length, factors });
});

router.patch('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const updated = await EmissionFactor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;