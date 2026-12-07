// 1. Build and append a new book card to #card-section
const addCard = (book) => {
    const cardSection = document.getElementById('card-section');
    const cardHTML = `
        <div class="col s12 m6 l4">
            <div class="card hoverable">
                <div class="card-image">
                    <img src="${book.image}" alt="${book.title} Cover">
                </div>
                <div class="card-content">
                    <span class="card-title truncate">${book.title}</span>
                    <p><strong>Author:</strong> ${book.author}</p>
                    <p>${book.description}</p>
                </div>
                <div class="card-action">
                    <a class="modal-trigger more-info-btn" href="#info-modal">More Info</a>
                </div>
            </div>
        </div>
    `;
    cardSection.insertAdjacentHTML('beforeend', cardHTML);
};

// 2. Capture modal inputs and POST to server
const submitForm = () => {
    const formData = {
        title: document.getElementById('title').value.trim(),
        author: document.getElementById('author').value.trim(),
        isbn: document.getElementById('isbn').value.trim(),
        description: document.getElementById('description').value.trim()
    };

    if (formData.title) {
        fetch('/api/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        })
        .then(response => response.json())
        .then(result => {
            if (result.statusCode === 201) {
                addCard(result.data);
                document.getElementById('book-form').reset();
            }
        })
        .catch(error => console.error('Error saving book:', error));
    }
};


// Fetch books from the Express GET endpoint and render them
const getBooks = () => {
    fetch('/api/books')
        .then(response => response.json())
        .then(result => {
            if (result.statusCode === 200) {
                result.data.forEach(book => addCard(book));
            }
        })
        .catch(error => console.error('Error fetching books:', error));
};

// 3. Initialize Modals, Character Counter, and Click Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Initialise modals
    const modals = document.querySelectorAll('.modal');
    M.Modal.init(modals);

    // Load books from server
    getBooks();

    // Initialise char counter on description textarea
    const textareas = document.querySelectorAll('textarea#description');
    M.CharacterCounter.init(textareas);

    // Save Book button listener
    const submitBtn = document.getElementById('form-submit');
    if (submitBtn) {
        submitBtn.addEventListener('click', submitForm);
    }

    // Populate #info-modal when "More Info" link is clicked
    document.getElementById('card-section').addEventListener('click', (e) => {
        if (e.target.classList.contains('more-info-btn')) {
            const card = e.target.closest('.card');
            const paragraphs = card.querySelectorAll('.card-content p');

            document.getElementById('info-title').textContent = card.querySelector('.card-title').textContent;
            document.getElementById('info-author').innerHTML = paragraphs[0].innerHTML;
            document.getElementById('info-description').textContent = paragraphs[1].textContent;
        }
    });
});
