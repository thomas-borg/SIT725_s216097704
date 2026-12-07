const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/bookshelfDB');

const BookSchema = new mongoose.Schema({
    title: String,
    author: String,
    isbn: String,
    image: String,
    description: String
});

const Book = mongoose.model('Book', BookSchema);

const baseUrl = 'https://covers.openlibrary.org/b/isbn/';

const cardList = [
    {
        title: "Dune",
        author: "Frank Herbert",
        isbn: "9780441172719",
        description: "A classic sci-fi novel set on the desert planet Arrakis."
    },
    {
        title: "Mistborn: The Final Empire",
        author: "Brandon Sanderson",
        isbn: "9780765350381",
        description: "A heist crew plans to overthrow an immortal ruler using metal-based magic."
    },
    {
        title: "The Hobbit",
        author: "J.R.R. Tolkien",
        isbn: "9780547928227",
        description: "Bilbo Baggins is swept into an epic quest to reclaim a lost dwarf kingdom."
    }
];

async function seedDatabase() {
    await Book.deleteMany({});
    for (const item of cardList) {
        const book = new Book({
            ...item,
            image: `${baseUrl}${item.isbn}-L.jpg`
        });
        await book.save();
        console.log(`Saved: ${item.title}`);
    }
    mongoose.connection.close();
}

seedDatabase();
