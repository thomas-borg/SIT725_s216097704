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

module.exports = {
  getAllBooks,
  getBookById
};
