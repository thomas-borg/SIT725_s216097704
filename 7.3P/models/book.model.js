const mongoose = require('mongoose');
const mongooseLeanGetters = require('mongoose-lean-getters');

// Allowed genres
const GENRES = [
  'Classic', 'Fantasy', 'Historical Fiction', 'Science Fiction', 'Mystery', 'Romance',
  'Thriller', 'Horror', 'Non-Fiction', 'Biography', 'Young Adult', 'Other'
];

// Book schema with field-level validation
const BookSchema = new mongoose.Schema({
  id: {
    type: String,
    cast: false,
    required: [true, 'id is required'],
    unique: true,
    index: true,
    immutable: true,
    trim: true,
    match: [/^b\d+$/, 'id must be the letter "b" followed by digits (e.g. b1)'],
    maxlength: [20, 'id must be at most 20 characters']
  },
  title: {
    type: String,
    cast: false,
    required: [true, 'title is required'],
    trim: true,
    maxlength: [150, 'title must be at most 150 characters']
  },
  author: {
    type: String,
    cast: false,
    required: [true, 'author is required'],
    trim: true,
    minlength: [2, 'author must be at least 2 characters'],
    maxlength: [100, 'author must be at most 100 characters']
  },
  year: {
    type: Number,
    cast: false,
    required: [true, 'year is required'],
    min: [1450, 'year must be 1450 or later'],
    validate: [
      { validator: Number.isInteger, message: 'year must be a whole number' },
      { validator: v => v <= new Date().getFullYear(), message: 'year cannot be in the future' }
    ]
  },
  genre: {
    type: String,
    cast: false,
    required: [true, 'genre is required'],
    trim: true,
    enum: { values: GENRES, message: `genre must be one of: ${GENRES.join(', ')}` }
  },
  summary: {
    type: String,
    cast: false,
    required: [true, 'summary is required'],
    trim: true,
    minlength: [10, 'summary must be at least 10 characters'],
    maxlength: [1000, 'summary must be at most 1000 characters']
  },
  price: {
    type: mongoose.Decimal128,
    required: [true, 'price is required'],
    get: v => v?.toString(),
    validate: {
      validator: v => {
        const value = v.toString();
        return /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0 && Number(value) <= 1000;
      },
      message: 'price must be between 0.01 and 1000 with at most 2 decimal places'
    }
  }
}, {
  toJSON: { getters: true, virtuals: false, transform(_doc, ret) { delete ret.__v; return ret; } },
  toObject: { getters: true, virtuals: false }
});

BookSchema.plugin(mongooseLeanGetters);

module.exports = mongoose.model('Book', BookSchema);
