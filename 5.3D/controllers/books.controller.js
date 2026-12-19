// Import the service
const booksService = require('../services/books.service');

// GET all books
exports.getAllBooks = async (req, res, next) => {
  try {
    const books = await booksService.getAllBooks();
    res.status(200).json({
      status: 200,
      data: books,
      message: 'Books retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
};

// GET a single book by id
exports.getBookById = async (req, res, next) => {
  try {
    const book = await booksService.getBookById(req.params.id);

    if (!book) {
      return res.status(404).json({
        status: 404,
        message: 'Book not found'
      });
    }

    res.status(200).json({
      status: 200,
      data: book,
      message: 'Book retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
};
