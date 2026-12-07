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

app.listen(port, () => {
  console.log("App listening to: " + port);
})

  // const baseUrl = 'https://' + 'covers.openlibrary.org' + '/b/isbn/';

  // const cardList = [
  //     {
  //         title: "Dune",
  //         author: "Frank Herbert",
  //         image: baseUrl + "9780441172719-L.jpg",
  //         description: "A classic sci-fi novel set on the desert planet Arrakis."
  //     },
  //     {
  //         title: "Mistborn: The Final Empire",
  //         author: "Brandon Sanderson",
  //         image: baseUrl + "9780765350381-L.jpg",
  //         description: "A heist crew plans to overthrow an immortal ruler using metal-based magic."
  //     },
  //     {
  //         title: "The Hobbit",
  //         author: "J.R.R. Tolkien",
  //         image: baseUrl + "9780547928227-L.jpg",
  //         description: "Bilbo Baggins is swept into an epic quest to reclaim a lost dwarf kingdom."
  //     }
  // ];
