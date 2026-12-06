const express = require('express');
const { protect } = require('../middleware/auth');
const { MVP_FORM_FIELDS } = require('../services/formSchema');

const router = express.Router();

router.get('/', protect, (req, res) => {
  const { scope } = req.query;
  let fields = MVP_FORM_FIELDS;
  if (req.user.role !== 'ADMIN') {
    fields = fields.filter((f) => f.ownerDept === req.user.department);
  }
  if (scope) {
    fields = fields.filter((f) => f.scope === scope);
  }
  res.json({ department: req.user.department, role: req.user.role, count: fields.length, fields });
});

module.exports = router;