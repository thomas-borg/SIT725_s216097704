/**
 * SIT725 – 5.3D Validation Tests (MANDATORY TEMPLATE)
 *
 * HOW TO RUN: (Node.js 18+ is required)
 *   1. Start MongoDB
 *   2. Start your server (npm start)
 *   3. node validation-tests.js
 *
 * DO NOT MODIFY:
 *   - Output format (TEST|, SUMMARY|, COVERAGE|)
 *   - test() function signature
 *   - Exit behaviour
 *   - coverageTracker object
 *   - Logging structure
 *
 * YOU MUST:
 *   - Modify makeValidBook() to satisfy your schema rules
 *   - Add sufficient tests to meet coverage requirements
 */

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const API_BASE = "/api/books";

// =============================
// INTERNAL STATE (DO NOT MODIFY)
// =============================

const results = [];

const coverageTracker = {
  CREATE_FAIL: 0,
  UPDATE_FAIL: 0,
  TYPE: 0,
  REQUIRED: 0,
  BOUNDARY: 0,
  LENGTH: 0,
  TEMPORAL: 0,
  UNKNOWN_CREATE: 0,
  UNKNOWN_UPDATE: 0,
  IMMUTABLE: 0,
};

// =============================
// OUTPUTS FORMAT (DO NOT MODIFY)
// =============================

function logHeader(uniqueId) {
  console.log("SIT725_VALIDATION_TESTS");
  console.log(`BASE_URL=${BASE_URL}`);
  console.log(`API_BASE=${API_BASE}`);
  console.log(`INFO|Generated uniqueId=${uniqueId}`);
}

function logResult(r) {
  console.log(
    `TEST|${r.id}|${r.name}|${r.method}|${r.path}|expected=${r.expected}|actual=${r.actual}|pass=${r.pass ? "Y" : "N"}`
  );
}

function logSummary() {
  const failed = results.filter(r => !r.pass).length;
  console.log(
    `SUMMARY|pass=${failed === 0 ? "Y" : "N"}|failed=${failed}|total=${results.length}`
  );
  return failed === 0;
}

function logCoverage() {
  console.log(
    `COVERAGE|CREATE_FAIL=${coverageTracker.CREATE_FAIL}` +
    `|UPDATE_FAIL=${coverageTracker.UPDATE_FAIL}` +
    `|TYPE=${coverageTracker.TYPE}` +
    `|REQUIRED=${coverageTracker.REQUIRED}` +
    `|BOUNDARY=${coverageTracker.BOUNDARY}` +
    `|LENGTH=${coverageTracker.LENGTH}` +
    `|TEMPORAL=${coverageTracker.TEMPORAL}` +
    `|UNKNOWN_CREATE=${coverageTracker.UNKNOWN_CREATE}` +
    `|UNKNOWN_UPDATE=${coverageTracker.UNKNOWN_UPDATE}` +
    `|IMMUTABLE=${coverageTracker.IMMUTABLE}`
  );
}

// =============================
// HTTP HELPER
// =============================

async function http(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  return { status: res.status, text };
}

// =============================
// TEST REGISTRATION FUNCTION
// =============================

async function test({ id, name, method, path, expected, body, tags }) {

  const { status } = await http(method, path, body);
  const pass = status === expected;

  const result = { id, name, method, path, expected, actual: status, pass };
  results.push(result);
  logResult(result);

  // treat missing or invalid tags as []
  const safeTags = Array.isArray(tags) ? tags : [];

  safeTags.forEach(tag => {
    if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
      coverageTracker[tag]++;
    }
  });
}

// =============================
// STUDENT MUST MODIFY THESE
// =============================

function makeValidBook(id) {
  return {
    id,
    title: "Valid Title",
    author: "Valid Author",
    year: 2020,
    genre: "Other",
    summary: "Valid summary text that satisfies your rules.",
    price: "9.99"
  };
}

function makeValidUpdate() {
  return {
    title: "Updated Title",
    author: "Updated Author",
    year: 2021,
    genre: "Other",
    summary: "Updated summary text.",
    price: "10.50"
  };
}

// =============================
// REQUIRED BASE TESTS (DO NOT REMOVE)
// =============================

async function run() {

  const uniqueId = `b${Date.now()}`;
  logHeader(uniqueId);

  const createPath = API_BASE;
  const updatePath = (id) => `${API_BASE}/${id}`;

  // ---- T01 Valid CREATE ----
  await test({
    id: "T01",
    name: "Valid create",
    method: "POST",
    path: createPath,
    expected: 201,
    body: makeValidBook(uniqueId),
    tags: []
  });

  // ---- T02 Duplicate ID ----
  await test({
    id: "T02",
    name: "Duplicate ID",
    method: "POST",
    path: createPath,
    expected: 409,
    body: makeValidBook(uniqueId),
    tags: ["CREATE_FAIL"]
  });

  // ---- T03 Immutable ID ----
  await test({
    id: "T03",
    name: "Immutable ID on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), id: "b999" },
    tags: ["UPDATE_FAIL", "IMMUTABLE"]
  });

  // ---- T04 Unknown field CREATE ----
  await test({
    id: "T04",
    name: "Unknown field CREATE",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`b${Date.now()+1}`), hack: true },
    tags: ["CREATE_FAIL", "UNKNOWN_CREATE"]
  });

  // ---- T05 Unknown field UPDATE ----
  await test({
    id: "T05",
    name: "Unknown field UPDATE",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), hack: true },
    tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"]
  });

  // =====================================
  // STUDENTS MUST ADD ADDITIONAL TESTS
  // =====================================
  //
  // Add tests covering:
  // - REQUIRED
  // - TYPE
  // - BOUNDARY
  // - LENGTH
  // - TEMPORAL
  // - UPDATE_FAIL
  //
  // Each test must include appropriate tags.
  //

  // Build a unique id for a test from the run's uniqueId
  const idFor = (suffix) => `${uniqueId}${suffix}`;

  // Build a valid book with one field removed
  const withoutField = (id, field) => {
    const book = makeValidBook(id);
    delete book[field];
    return book;
  };

  const currentYear = new Date().getFullYear();

  // ---- REQUIRED (create) ----
  await test({
    id: "T06",
    name: "Missing id",
    method: "POST",
    path: createPath,
    expected: 400,
    body: withoutField(idFor("06"), "id"),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  await test({
    id: "T07",
    name: "Missing title",
    method: "POST",
    path: createPath,
    expected: 400,
    body: withoutField(idFor("07"), "title"),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  await test({
    id: "T08",
    name: "Missing author",
    method: "POST",
    path: createPath,
    expected: 400,
    body: withoutField(idFor("08"), "author"),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  await test({
    id: "T09",
    name: "Missing year",
    method: "POST",
    path: createPath,
    expected: 400,
    body: withoutField(idFor("09"), "year"),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  await test({
    id: "T10",
    name: "Missing genre",
    method: "POST",
    path: createPath,
    expected: 400,
    body: withoutField(idFor("10"), "genre"),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  await test({
    id: "T11",
    name: "Missing summary",
    method: "POST",
    path: createPath,
    expected: 400,
    body: withoutField(idFor("11"), "summary"),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  await test({
    id: "T12",
    name: "Missing price",
    method: "POST",
    path: createPath,
    expected: 400,
    body: withoutField(idFor("12"), "price"),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  await test({
    id: "T13",
    name: "Whitespace-only title",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("13")), title: "   " },
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // ---- TYPE (create) ----
  await test({
    id: "T14",
    name: "id as number",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("14")), id: 14 },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  await test({
    id: "T15",
    name: "title as number",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("15")), title: 123 },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  await test({
    id: "T16",
    name: "author as boolean",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("16")), author: true },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  await test({
    id: "T17",
    name: "year as string",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("17")), year: "2020" },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  await test({
    id: "T18",
    name: "year not a whole number",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("18")), year: 2020.5 },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  await test({
    id: "T19",
    name: "genre as number",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("19")), genre: 5 },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  await test({
    id: "T20",
    name: "summary as array",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("20")), summary: ["Valid summary text"] },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  await test({
    id: "T21",
    name: "price not numeric",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("21")), price: "abc" },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  // ---- BOUNDARY (create) ----
  await test({
    id: "T22",
    name: "year below minimum (1449)",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("22")), year: 1449 },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  await test({
    id: "T23",
    name: "year at minimum (1450)",
    method: "POST",
    path: createPath,
    expected: 201,
    body: { ...makeValidBook(idFor("23")), year: 1450 },
    tags: ["BOUNDARY"]
  });

  await test({
    id: "T24",
    name: "price zero",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("24")), price: "0" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  await test({
    id: "T25",
    name: "price negative",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("25")), price: "-5.00" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  await test({
    id: "T26",
    name: "price at minimum (0.01)",
    method: "POST",
    path: createPath,
    expected: 201,
    body: { ...makeValidBook(idFor("26")), price: "0.01" },
    tags: ["BOUNDARY"]
  });

  await test({
    id: "T27",
    name: "price above maximum (1000.01)",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("27")), price: "1000.01" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  await test({
    id: "T28",
    name: "price at maximum (1000)",
    method: "POST",
    path: createPath,
    expected: 201,
    body: { ...makeValidBook(idFor("28")), price: "1000" },
    tags: ["BOUNDARY"]
  });

  await test({
    id: "T29",
    name: "price with 3 decimal places",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("29")), price: "9.999" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  // ---- LENGTH (create) ----
  await test({
    id: "T30",
    name: "title too long (151)",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("30")), title: "a".repeat(151) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  await test({
    id: "T31",
    name: "title at maximum (150)",
    method: "POST",
    path: createPath,
    expected: 201,
    body: { ...makeValidBook(idFor("31")), title: "a".repeat(150) },
    tags: ["LENGTH"]
  });

  await test({
    id: "T32",
    name: "author too short (1)",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("32")), author: "A" },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  await test({
    id: "T33",
    name: "author too long (101)",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("33")), author: "a".repeat(101) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  await test({
    id: "T34",
    name: "summary too short (9)",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("34")), summary: "a".repeat(9) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  await test({
    id: "T35",
    name: "summary too long (1001)",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("35")), summary: "a".repeat(1001) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  await test({
    id: "T36",
    name: "id too long (21)",
    method: "POST",
    path: createPath,
    expected: 400,
    body: makeValidBook(`b${"1".repeat(20)}`),
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // ---- FORMAT AND ALLOWED VALUES (create) ----
  await test({
    id: "T37",
    name: "id wrong format",
    method: "POST",
    path: createPath,
    expected: 400,
    body: makeValidBook("book1"),
    tags: ["CREATE_FAIL"]
  });

  await test({
    id: "T38",
    name: "genre not in allowed list",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("38")), genre: "Cooking" },
    tags: ["CREATE_FAIL"]
  });

  // ---- TEMPORAL (create) ----
  await test({
    id: "T39",
    name: "year in the future",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(idFor("39")), year: currentYear + 1 },
    tags: ["CREATE_FAIL", "TEMPORAL"]
  });

  await test({
    id: "T40",
    name: "year is current year",
    method: "POST",
    path: createPath,
    expected: 201,
    body: { ...makeValidBook(idFor("40")), year: currentYear },
    tags: ["TEMPORAL"]
  });

  // ---- UPDATE ----
  await test({
    id: "T41",
    name: "Valid update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 200,
    body: makeValidUpdate(),
    tags: []
  });

  await test({
    id: "T42",
    name: "Update with unchanged id",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 200,
    body: { ...makeValidUpdate(), id: uniqueId },
    tags: []
  });

  await test({
    id: "T43",
    name: "Update non-existent book",
    method: "PUT",
    path: updatePath(idFor("404")),
    expected: 404,
    body: makeValidUpdate(),
    tags: ["UPDATE_FAIL"]
  });

  await test({
    id: "T44",
    name: "Update title to null",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { title: null },
    tags: ["UPDATE_FAIL", "REQUIRED"]
  });

  await test({
    id: "T45",
    name: "Update year as string",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { year: "2021" },
    tags: ["UPDATE_FAIL", "TYPE"]
  });

  await test({
    id: "T46",
    name: "Update price to zero",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { price: "0" },
    tags: ["UPDATE_FAIL", "BOUNDARY"]
  });

  await test({
    id: "T47",
    name: "Update summary too short",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { summary: "short" },
    tags: ["UPDATE_FAIL", "LENGTH"]
  });

  await test({
    id: "T48",
    name: "Update year in the future",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { year: currentYear + 1 },
    tags: ["UPDATE_FAIL", "TEMPORAL"]
  });

  await test({
    id: "T49",
    name: "Update genre not in allowed list",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { genre: "Cooking" },
    tags: ["UPDATE_FAIL"]
  });

  const pass = logSummary();
  logCoverage();

  process.exit(pass ? 0 : 1);
}

run().catch(err => {
  console.error("ERROR", err);
  process.exit(2);
});
