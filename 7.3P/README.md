# SIT725 Task 7.3P - Socket Programming

A Node.js, Express and MongoDB "Books" catalogue structured using the MVC pattern (routes, controllers, services, models), with a vanilla HTML/JS client. Extends 6.1C with real-time communication using Socket.IO: every open browser tab sees a live count of readers online, and is notified instantly when any client adds a book. Book prices are stored in AUD as `Decimal128`.

## Prerequisites
- **Node.js 18+** installed
- **MongoDB Community Server** running locally on `mongodb://localhost:27017`

## Setup & Run
1. From your terminal, navigate to the `7.3P` directory.
2. Run `npm install` to install dependencies (`express`, `mongoose`, `mongoose-lean-getters`, `socket.io`) and dev dependencies (`mocha`, `chai`).
3. Run `npm run seed` to populate `booksDB` with the five sample books.
4. Run `npm start` (or `node server.js`) to start the server at `http://localhost:3000`.

## Real-time Features
Express and Socket.IO share one HTTP server on port 3000. The client loads the Socket.IO library from `/socket.io/socket.io.js` and connects when the page opens.

| Event | Sent by | Sent to | When | Data |
|---|---|---|---|---|
| `readerCount` | Server | All clients (`io.emit`) | A client connects or disconnects | Number of connected clients |
| `bookAdded` | Server | All clients (`io.emit`) | `POST /api/books` succeeds (`201`) | The created book |

- **Readers online:** every tab shows the current number of connected readers, updated live in all tabs whenever one opens or closes. The server logs each connection and disconnection with its socket id.
- **New books:** after a book is saved, the controller broadcasts it to every client. Each tab shows a "New book added" notice, and tabs that have loaded the list add the book to it without refreshing. Rejected requests (`400`, `409`) are never broadcast, because the broadcast only runs after the book has been saved.

### Trying it
1. Open `http://localhost:3000` in two browser tabs. Both show "Readers online: 2".
2. Click "Get all books" in one tab only.
3. Add a book from a terminal:
   ```bash
   curl -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"id":"b6","title":"Mort","author":"Terry Pratchett","year":1987,"genre":"Fantasy","summary":"Death takes on an apprentice, with predictably chaotic results.","price":"24.50"}'
   ```
4. Both tabs show the notice, and the tab with the list loaded adds the new book to it.
5. Run `npm run seed` afterwards to remove the added book.

## Running the Tests
1. Make sure MongoDB is running, the database is seeded, and the server is started (the API tests send real requests to it).
2. In a second terminal, run `npm test`.
3. Mocha runs every file in `test/`. All 16 tests should pass.
4. The API tests remove the book they create, so no re-seed is needed afterwards.

## Tests
| File | Type | What it covers |
|---|---|---|
| `test/books.api.test.js` | API (black-box) | `GET /api/books`: all seeded books returned, prices formatted as 2-decimal strings. `GET /api/books/:id`: valid id, missing id (`404`), case-sensitive id (`404`). `POST /api/books`: valid book (`201`), duplicate id (`409`), future year (`400` with a clear message). |
| `test/calculateTotal.test.js` | Unit (white-box) | `calculateTotal()`: valid totals, empty list, floating-point accuracy (`0.10 + 0.20` = `"0.30"`), and rejection of non-numeric, negative, non-string and non-array input. |

Each file mixes valid, invalid and edge cases. The `POST` tests use Mocha `before()` and `after()` hooks to delete the test book before and after the run, so every run starts from the same state.

## Project Structure
- `server.js` - Connects to MongoDB, sets up middleware, serves `public/`, mounts the books routes at `/api/books`, provides the integrity check, and handles 404s, malformed JSON and server errors. Creates the HTTP server shared by Express and Socket.IO, broadcasts the reader count, and makes `io` available to controllers via `app.set('io', io)`.
- `routes/books.routes.js` - Maps each endpoint to its controller function (no logic).
- `controllers/index.js` - Aggregates all controllers into a single import.
- `controllers/books.controller.js` - Rejects unknown fields and id changes, calls the service, converts results and errors into JSON responses with the correct status codes, and broadcasts `bookAdded` after a successful create.
- `services/books.service.js` - Reads, creates and updates books in MongoDB; the only layer that accesses data.
- `models/book.model.js` - Book schema with field-level validation rules (see below).
- `utils/calculateTotal.js` - Adds up a list of price strings and returns the total as a 2-decimal string, working in whole cents to avoid floating-point errors.
- `scripts/seed.js` - Clears the `books` collection and inserts the five sample books.
- `public/index.html` - Page structure: readers online, new book notice, "Get all books" button, book list and details.
- `public/css/styles.css` - Page styling.
- `public/js/scripts.js` - Fetches and renders books, connects to the server's socket, and handles the `readerCount` and `bookAdded` events.
- `test/` - Mocha and Chai test files (see Tests above).

## API Endpoints
| Method | Path | Success | Failure |
|---|---|---|---|
| `GET` | `/api/books` | `200` all books | - |
| `GET` | `/api/books/:id` | `200` the book | `404` not found |
| `POST` | `/api/books` | `201` the created book | `400` validation failed or unknown field, `409` duplicate id |
| `PUT` | `/api/books/:id` | `200` the updated book | `400` validation failed, unknown field or id change, `404` not found |
| `GET` | `/api/integrity-check42` | `204` no content | - |

Successful responses use the shape `{ status, data, message }`. Validation failures return `{ status: 400, message: "Validation failed", errors: [...] }`, listing every problem found. Malformed JSON returns `400`.

## Validation Rules
| Field | Rules |
|---|---|
| `id` | Required, string, unique, cannot be changed, format `b` followed by digits, max 20 characters |
| `title` | Required, string, trimmed, max 150 characters |
| `author` | Required, string, trimmed, 2-100 characters |
| `year` | Required, whole number, 1450 or later, not in the future |
| `genre` | Required, string, one of an allowed list of genres |
| `summary` | Required, string, trimmed, 10-1000 characters |
| `price` | Required, `Decimal128`, 0.01-1000, at most 2 decimal places |

Any field not listed above is rejected with `400`.

## Notes
- `cast: false` is set on each field so values of the wrong type (e.g. `"2020"` for `year`) are rejected rather than silently converted.
- `runValidators: true` is used on updates, because Mongoose skips schema validation on updates by default.
- `mongoose-lean-getters` is used so the schema's price getter also applies to `.lean()` queries, which return plain objects; without it, `price` would be returned as `{ "$numberDecimal": "..." }`.
