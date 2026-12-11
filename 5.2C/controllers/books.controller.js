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

// GET a single book by id
exports.getBookById = (req, res) => {
  const book = booksService.getBookById(req.params.id);

  if (!book) {
    return res.status(404).json({
      status: 404,
      message: 'Book not found'
    });
  }

  res.json({
    status: 200,
    data: book,
    message: 'Book retrieved successfully'
  });
};
