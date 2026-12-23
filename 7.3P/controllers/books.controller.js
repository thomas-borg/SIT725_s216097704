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

// Fields a client is allowed to send
const ALLOWED_FIELDS = new Set(['id', 'title', 'author', 'year', 'genre', 'summary', 'price']);

// Return the names of any fields that are not in the allowed list
const findUnknownFields = (body) =>
  Object.keys(body).filter(key => !ALLOWED_FIELDS.has(key));

// Send a 400 response listing each validation problem
const sendValidationError = (res, err) => {
  const problems = err.name === 'ValidationError' ? Object.values(err.errors) : [err];
  const errors = problems.map(e =>
    e.name === 'CastError' ? `${e.path} has an invalid type` : e.message
  );

  return res.status(400).json({
    status: 400,
    message: 'Validation failed',
    errors
  });
};

// POST a new book
exports.createBook = async (req, res, next) => {
  try {
    const body = req.body ?? {};

    const unknownFields = findUnknownFields(body);
    if (unknownFields.length > 0) {
      return res.status(400).json({
        status: 400,
        message: `Unknown field(s): ${unknownFields.join(', ')}`
      });
    }

    const book = await booksService.createBook(body);

    // Tell every connected reader about the new book
    req.app.get('io').emit('bookAdded', book);

    res.status(201).json({
      status: 201,
      data: book,
      message: 'Book created successfully'
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        status: 409,
        message: `A book with id "${req.body.id}" already exists`
      });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return sendValidationError(res, err);
    }
    next(err);
  }
};

// PUT (update) an existing book by id
exports.updateBook = async (req, res, next) => {
  try {
    const body = req.body ?? {};

    const unknownFields = findUnknownFields(body);
    if (unknownFields.length > 0) {
      return res.status(400).json({
        status: 400,
        message: `Unknown field(s): ${unknownFields.join(', ')}`
      });
    }

    if (body.id !== undefined && body.id !== req.params.id) {
      return res.status(400).json({
        status: 400,
        message: 'id cannot be changed'
      });
    }

    const { id, ...updates } = body;
    const book = await booksService.updateBook(req.params.id, updates);

    if (!book) {
      return res.status(404).json({
        status: 404,
        message: 'Book not found'
      });
    }

    res.status(200).json({
      status: 200,
      data: book,
      message: 'Book updated successfully'
    });
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return sendValidationError(res, err);
    }
    next(err);
  }
};
