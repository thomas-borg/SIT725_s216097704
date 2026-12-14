# SIT725 Task 5.2C - MVC + Database

A Node.js, Express and MongoDB read-only "Books" catalogue structured using the MVC pattern (routes, controllers, services, models), with a vanilla HTML/JS client. Book prices are stored in AUD as `Decimal128`.

## Prerequisites
- **Node.js** installed
- **MongoDB Community Server** running locally on `mongodb://localhost:27017`

## Setup & Run
1. From your terminal, navigate to the `5.2C` directory.
2. Run `npm install` to install dependencies (`express`, `mongoose`, `mongoose-lean-getters`).
3. Run `npm run seed` to populate `booksDB` with the five sample books.
4. Run `npm start` (or `node server.js`) to start the server at `http://localhost:3000`.

## Project Structure
- `server.js` - Connects to MongoDB, sets up middleware, serves `public/`, mounts the books routes at `/api/books`, and handles 404s and server errors.
- `routes/books.routes.js` - Maps each endpoint to its controller function (no logic).
- `controllers/index.js` - Aggregates all controllers into a single import.
- `controllers/books.controller.js` - Calls the service, builds JSON responses (including 404 for unknown ids), and passes errors to the error handler.
- `services/books.service.js` - Queries MongoDB using lean queries; the only layer that accesses data.
- `models/book.model.js` - Book schema with required fields, a unique `id`, and `price` as `Decimal128` with a getter that returns it as a string.
- `scripts/seed.js` - Clears the `books` collection and inserts the five sample books.
- `public/index.html` - Client page: "Get all books" lists each title and price; clicking a book fetches and shows its full details.

## API Endpoints
- `GET /` - Serves the client page from `public/`.
- `GET /api/books` - Returns all books as `{ status, data, message }`.
- `GET /api/books/:id` - Returns the book with the given id (e.g. `/api/books/b2`), or `404` with `Book not found`.

## Notes
- `mongoose-lean-getters` is used so the schema's price getter also applies to `.lean()` queries, which return plain objects; without it, `price` would be returned as `{ "$numberDecimal": "..." }`.
