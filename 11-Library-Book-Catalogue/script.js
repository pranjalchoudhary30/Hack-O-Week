const books = [
    { title: "Clean Code", author: "Robert C. Martin", genre: "Programming" },
    { title: "The Alchemist", author: "Paulo Coelho", genre: "Fiction" },
    { title: "Atomic Habits", author: "James Clear", genre: "Self Growth" }
];

const bookForm = document.getElementById("bookForm");
const titleInput = document.getElementById("titleInput");
const authorInput = document.getElementById("authorInput");
const genreInput = document.getElementById("genreInput");
const searchInput = document.getElementById("searchInput");
const bookList = document.getElementById("bookList");
const emptyState = document.getElementById("emptyState");
const bookCount = document.getElementById("bookCount");
const visibleCount = document.getElementById("visibleCount");

function renderBooks() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = books.filter((book) =>
        [book.title, book.author, book.genre].join(" ").toLowerCase().includes(query)
    );

    bookList.innerHTML = filtered
        .map(
            (book) => `
            <article class="book-card">
                <h3>${book.title}</h3>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>Genre:</strong> ${book.genre || "General"}</p>
            </article>
        `
        )
        .join("");

    emptyState.classList.toggle("hidden", filtered.length !== 0);
    bookCount.textContent = books.length;
    visibleCount.textContent = filtered.length;
}

bookForm.addEventListener("submit", (event) => {
    event.preventDefault();

    books.unshift({
        title: titleInput.value.trim(),
        author: authorInput.value.trim(),
        genre: genreInput.value.trim()
    });

    bookForm.reset();
    renderBooks();
});

searchInput.addEventListener("input", renderBooks);

renderBooks();
