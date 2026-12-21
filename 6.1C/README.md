# SIT725 Task 5.3D - Software Quality: Validation and Safe Writes

A Node.js, Express and MongoDB "Books" catalogue structured using the MVC pattern (routes, controllers, services, models), with a vanilla HTML/JS client. Extends 5.2C with safe-write endpoints (create and update), strict schema validation, and an automated validation test suite. Book prices are stored in AUD as `Decimal128`.

## Prerequisites
- **Node.js 18+** installed
- **MongoDB Community Server** running locally on `mongodb://localhost:27017`

## Setup & Run
1. From your terminal, navigate to the `5.3D` directory.
2. Run `npm install` to install dependencies (`express`, `mongoose`, `mongoose-lean-getters`).
3. Run `npm run seed` to populate `booksDB` with the five sample books.
4. Run `npm start` (or `node server.js`) to start the server at `http://localhost:3000`.

## Running the Validation Tests
1. Make sure MongoDB and the server are running.
2. In a second terminal, run `npm test` (or `node validation-tests.js`).
3. All tests should pass, ending with `SUMMARY|pass=Y` and exit code `0`.
4. Run `npm run seed` afterwards to remove the books created during testing.

## Project Structure
- `server.js` - Connects to MongoDB, sets up middleware, serves `public/`, mounts the books routes at `/api/books`, provides the integrity check, and handles 404s, malformed JSON and server errors.
- `routes/books.routes.js` - Maps each endpoint to its controller function (no logic).
- `controllers/index.js` - Aggregates all controllers into a single import.
- `controllers/books.controller.js` - Rejects unknown fields and id changes, calls the service, and converts results and errors into JSON responses with the correct status codes.
- `services/books.service.js` - Reads, creates and updates books in MongoDB; the only layer that accesses data.
- `models/book.model.js` - Book schema with field-level validation rules (see below).
- `scripts/seed.js` - Clears the `books` collection and inserts the five sample books.
- `public/index.html` - Client page: "Get all books" lists each title and price; clicking a book fetches and shows its full details.
- `validation-tests.js` - Automated tests for every validation rule, built on the unit's mandatory template.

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
