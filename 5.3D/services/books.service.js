const Book = require('../models/book.model');

// Queries use .lean() to return plain objects for better performance.
// { getters: true } (via mongoose-lean-getters) converts the Decimal128 price to a string,
// and .select('-__v') excludes Mongoose's internal version key.

// Return all books
async function getAllBooks() {
  return Book.find({}).select('-__v').lean({ getters: true });
}

// Return the book with the matching id, or null if none exists
async function getBookById(id) {
  return Book.findOne({ id }).select('-__v').lean({ getters: true });
}

// Create a new book from the allowed fields and return it as a plain object
async function createBook(data) {
  const { id, title, author, year, genre, summary, price } = data;
  const book = await Book.create({ id, title, author, year, genre, summary, price });
  return book.toJSON();
}

// Update the book with the matching id and return the updated book, or null if none exists
async function updateBook(id, updates) {
  return Book.findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  ).select('-__v').lean({ getters: true });
}

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook
};
