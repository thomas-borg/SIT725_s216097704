const express = require('express');
const router = express.Router();

// GET /api/books
router.get('/', (req, res) => {
  res.send('Books route is working');
});

module.exports = router;
