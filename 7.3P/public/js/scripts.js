const list = document.getElementById('booksList');
const readerCount = document.getElementById('readerCount');
const btn = document.getElementById('fetchBooksBtn');
const details = document.getElementById('bookDetails');
const notice = document.getElementById('notice');

// Books currently shown in the list, or null until they have been loaded
let currentBooks = null;

// Render each book's title and price as a list item
function render(books) {
  list.innerHTML = '';
  if (!Array.isArray(books) || books.length === 0) {
    list.textContent = 'No books found';
    return;
  }
  for (const book of books) {
    const li = document.createElement('li');
    li.textContent = `${book.title} ${book.price} AUD`;
    li.addEventListener('click', () => loadBookDetails(book.id));
    list.appendChild(li);
  }
}

// Fetch all books from the API
async function loadBooks() {
  details.hidden = true;
  currentBooks = null;
  list.textContent = 'Loading...';
  try {
    const res = await fetch('/api/books');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    currentBooks = body.data;
    render(currentBooks);
  } catch (err) {
    console.error('Error fetching books:', err);
    list.textContent = 'Error fetching books.';
  }
}

// Render one book's full details
function renderDetails(book) {
  details.innerHTML = '';
  const fields = [
    ['Title', book.title],
    ['Author', book.author],
    ['Year', book.year],
    ['Genre', book.genre],
    ['Summary', book.summary],
    ['Price (AUD)', book.price]
  ];
  for (const [label, value] of fields) {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = `${label}: `;
    p.appendChild(strong);
    p.append(value);
    details.appendChild(p);
  }
}

// Fetch a single book by id from the API
async function loadBookDetails(id) {
  details.hidden = false;
  details.textContent = 'Loading...';
  try {
    const res = await fetch(`/api/books/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    renderDetails(body.data);
  } catch (err) {
    console.error('Error fetching book details:', err);
    details.textContent = 'Error fetching book details.';
  }
}

// Load books when the button is clicked
btn.addEventListener('click', loadBooks);

// Connect to the server's socket
const socket = io();

// Show how many readers are currently online
socket.on('readerCount', (count) => {
  readerCount.textContent = `Readers online: ${count}`;
});

// Show a notice for each new book and add it to the list if the list is loaded
socket.on('bookAdded', (book) => {
  notice.textContent = `New book added: ${book.title} (${book.price} AUD)`;
  notice.hidden = false;

  if (currentBooks) {
    currentBooks.push(book);
    render(currentBooks);
  }
});
