const express = require("express");
const mongoose = require('mongoose');
const app = express();
const port = process.env.port || 3000;

app.use(express.static(__dirname+'/public'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/bookshelfDB')

mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB!');
});

// Define Schema and Model
const BookSchema = new mongoose.Schema({
  title: String,
  author: String,
  isbn: String,
  image: String,
  description: String
});

const Book = mongoose.model('Book', BookSchema);

// GET books from MongoDB
app.get('/api/books', async (req, res) => {
  const books = await Book.find({});
    res.json({ statusCode: 200, data: books, message: "Success" });
});

// POST book to MongoDB
app.post('/api/books', async (req, res) => {
    try {
        const { title, author, isbn, description } = req.body;
        const cleanIsbn = isbn ? isbn.trim() : '';
        const image = cleanIsbn
            ? `https://covers.openlibrary.org/b/isbn/${cleanIsbn}-L.jpg`
            : 'https://placehold.co/400x300/26a69a/white?text=No+Cover';

        const newBook = new Book({
            title,
            author,
            isbn: cleanIsbn,
            image,
            description
        });
        await newBook.save();
        res.status(201).json({ statusCode: 201, data: newBook, message: 'Book added successfully' });
    } catch (err) {
        res.status(400).json({ statusCode: 400, message: err.message });
    }
});

app.listen(port, () => {
  console.log("App listening to: " + port);
})
