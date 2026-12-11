const express = require('express');
const router = express.Router();

// Import the controller
const booksController = require('../controllers/books.controller');

// GET /api/books
router.get('/', booksController.getAllBooks);

module.exports = router;
