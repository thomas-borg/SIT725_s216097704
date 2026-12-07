# SIT725 Task 4.2P - Add A Database

A Node.js, Express, and MongoDB web application featuring a Materialize CSS frontend ("Tom's Bookshelf") with database-backed book cards, modals, and REST API endpoints.

## Prerequisites
- **Node.js** installed
- **MongoDB Community Server** running locally on `mongodb://127.0.0.1:27017`

## Setup & Run
1. From your terminal, navigate to the `4.2P` directory.
2. Run `npm install` to install dependencies (`express`, `mongoose`).
3. Run `node seed.js` to populate `bookshelfDB` with initial sample book records.
4. Run `npm start` (or `node server.js`) to start the server at `http://localhost:3000`.

## API Endpoints
- `GET /` - Serves the static Materialize web interface from `public/`.
- `GET /api/books` - Queries MongoDB (`bookshelfDB`) and returns a JSON array of book documents (`title`, `author`, `isbn`, `image`, `description`) rendered dynamically as cards on the client.
- `POST /api/books` - Generates an Open Library cover URL from the provided ISBN (or assigns a fallback placeholder) and saves a new book document to MongoDB.

## Features
- **MongoDB Persistence:** Stores and retrieves book records in a local MongoDB database using Mongoose.
- **Database Seeding (`seed.js`):** Populates initial sample books into MongoDB for immediate testing.
- **Dynamic Book Grid:** Fetches book documents from the Express server on page load and renders uniform Materialize cards.
- **Add Book Modal:** Interactive popup form that submits book details to `POST /api/books` so new books persist across page reloads.
- **Book Details Modal:** Displays full title, author, and description when clicking "More Info" on any card.
