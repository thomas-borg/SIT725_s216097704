const express = require('express');
const router = express.Router();

// Import all controllers via index.js
const Controllers = require('../controllers');

// GET /api/books
router.get('/', Controllers.booksController.getAllBooks);

module.exports = router;
