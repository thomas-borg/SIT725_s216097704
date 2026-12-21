const { expect } = require('chai');
const mongoose = require('mongoose');
const Book = require('../models/book.model');

const BASE_URL = 'http://localhost:3000/api/books';
const MONGO_URL = 'mongodb://localhost:27017/booksDB';
const TEST_ID = 'b9001';

// Build a valid book that uses the test id
function makeTestBook() {
  return {
    id: TEST_ID,
    title: 'Test Book',
    author: 'Test Author',
    year: 2020,
    genre: 'Other',
    summary: 'A book created by the API tests.',
    price: '9.99'
  };
}

// Send a JSON request and return the status code and parsed body
async function sendJson(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return { status: response.status, body: await response.json() };
}

describe('Books API', function () {

  describe('GET /api/books', function () {
    it('returns 200 and includes all five seeded books', async function () {
      const response = await fetch(BASE_URL);
      const body = await response.json();

      expect(response.status).to.equal(200);
      const ids = body.data.map(book => book.id);
      expect(ids).to.include.members(['b1', 'b2', 'b3', 'b4', 'b5']);
    });

    it('returns every price as a string with two decimal places', async function () {
      const response = await fetch(BASE_URL);
      const body = await response.json();

      for (const book of body.data) {
        expect(book.price).to.be.a('string').and.match(/^\d+\.\d{2}$/);
      }
    });
  });

  describe('GET /api/books/:id', function () {
    it('returns 200 and the matching book for a valid id', async function () {
      const response = await fetch(`${BASE_URL}/b1`);
      const body = await response.json();

      expect(response.status).to.equal(200);
      expect(body.data.title).to.equal('The Three-Body Problem');
    });

    it('returns 404 for an id that does not exist', async function () {
      const response = await fetch(`${BASE_URL}/b404`);
      const body = await response.json();

      expect(response.status).to.equal(404);
      expect(body.message).to.equal('Book not found');
    });

    it('treats ids as case-sensitive, so "B1" is not found', async function () {
      const response = await fetch(`${BASE_URL}/B1`);

      expect(response.status).to.equal(404);
    });
  });

  describe('POST /api/books', function () {

    // Connect to the database and remove any test book left by an earlier run
    before(async function () {
      await mongoose.connect(MONGO_URL);
      await Book.deleteOne({ id: TEST_ID });
    });

    // Remove the test book and close the database connection
    after(async function () {
      await Book.deleteOne({ id: TEST_ID });
      await mongoose.disconnect();
    });

    it('returns 201 and the created book for valid data', async function () {
      const { status, body } = await sendJson('POST', BASE_URL, makeTestBook());

      expect(status).to.equal(201);
      expect(body.data).to.include({ id: TEST_ID, title: 'Test Book', price: '9.99' });
    });

    it('returns 409 when the id already exists', async function () {
      const { status } = await sendJson('POST', BASE_URL, makeTestBook());

      expect(status).to.equal(409);
    });

    it('returns 400 with a clear message for a year in the future', async function () {
      const book = { ...makeTestBook(), id: 'b9002', year: new Date().getFullYear() + 1 };
      const { status, body } = await sendJson('POST', BASE_URL, book);

      expect(status).to.equal(400);
      expect(body.errors).to.include('year cannot be in the future');
    });
  });
});
