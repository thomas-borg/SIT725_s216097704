// Import the service
const booksService = require('../services/books.service');

// GET all books
exports.getAllBooks = (req, res) => {
  const books = booksService.getAllBooks();
  res.json({
    status: 200,
    data: books,
    message: 'Books retrieved successfully'
  });
};
