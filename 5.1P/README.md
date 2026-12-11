# SIT725 Task 5.1P - Using MVC Strategy

A Node.js and Express read-only "Books" catalogue structured using the MVC pattern (routes, controllers, services), with a vanilla HTML/JS client.

## Prerequisites
- **Node.js** installed

## Setup & Run
1. From your terminal, navigate to the `5.1P` directory.
2. Run `npm install` to install dependencies (`express`).
3. Run `npm start` (or `node server.js`) to start the server at `http://localhost:3000`.

## Project Structure
- `server.js` - Creates the Express app, serves `public/`, and mounts the books routes at `/api/books`.
- `routes/books.routes.js` - Maps each endpoint to its controller function (no logic).
- `controllers/index.js` - Aggregates all controllers into a single import.
- `controllers/books.controller.js` - Handles requests and builds JSON responses, including 404 for unknown ids.
- `services/books.service.js` - Holds the in-memory books array and the functions that read from it.
- `public/index.html` - Client page that fetches all books on load and lists each title and author.

## API Endpoints
- `GET /` - Serves the client page from `public/`.
- `GET /api/books` - Returns all books as `{ status, data, message }`.
- `GET /api/books/:id` - Returns the book with the given id (e.g. `/api/books/b2`), or `404` with `Book not found`.
