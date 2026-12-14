const express = require('express');
const mongoose = require('mongoose');

const PORT = 3000;

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/booksDB');

mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB');
});

// App and middleware
const app = express();
app.use(express.static(__dirname + '/public'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Import route file
const booksRoutes = require('./routes/books.routes');

// Mount the route at /api/books
app.use('/api/books', booksRoutes);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
