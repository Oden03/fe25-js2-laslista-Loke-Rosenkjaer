import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onValue,
  remove,
  update
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";


class Book {
  constructor(id, title, author, favorite, created) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.favorite = favorite;
    this.created = created;
  }
}

const firebaseConfig = {
  apiKey: "AIzaSyDDyRcvbOAD_cQcArSotLfTrLOiFprAiYQ",
  authDomain: "js2-project-1-a844e.firebaseapp.com",
  databaseURL: "https://js2-project-1-a844e-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "js2-project-1-a844e",
  storageBucket: "js2-project-1-a844e.firebasestorage.app",
  messagingSenderId: "565848555276",
  appId: "1:565848555276:web:f5fcaf0d89251be4095329"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const booksRef = ref(db, "Books");

const bookForm = document.getElementById("bookForm");
const titleInput = document.getElementById("title");
const authorInput = document.getElementById("author");
const favoriteInput = document.getElementById("favorite");
const showFavoritesCheckbox = document.getElementById("showFavorites");
const bookList = document.getElementById("book-list");
const sortSelect = document.getElementById("sort");

let allBooks = {};

sortSelect.addEventListener("change", renderBooks);
showFavoritesCheckbox.addEventListener("change", renderBooks);


onValue(booksRef, (snapshot) => {
  allBooks = snapshot.val() || {};
  renderBooks();
});

// Renderar böckerna
function renderBooks() {
  bookList.innerHTML = "";

  const booksArray = Object.entries(allBooks).map(([key, book]) =>
    new Book(
      key,
      book.title,
      book.author,
      book.favorite,
      book.created
    )
  );

  // FP: filtrering
  const filteredBooks = showFavoritesCheckbox.checked
    ? booksArray.filter(book => book.favorite)
    : booksArray;

  // FP: sortering 
  const sortedBooks = filteredBooks
    .slice()
    .sort((a, b) => {
      switch (sortSelect.value) {
        case "title-asc":
          return a.title.localeCompare(b.title, "sv");
        case "title-desc":
          return b.title.localeCompare(a.title, "sv");

        case "author-asc":
          return a.author.localeCompare(b.author, "sv");
        case "author-desc":
          return b.author.localeCompare(a.author, "sv");

        case "created-asc":
          return a.created - b.created;
        case "created-desc":
          return b.created - a.created;

        default:
          return 0;
      }
    });

  if (sortedBooks.length === 0) {
    bookList.innerHTML = "<p>Inga böcker hittades</p>";
    return;
  }

  // Renderar UI
  sortedBooks.forEach(book => {
    const bookDiv = document.createElement("div");
    bookDiv.innerHTML = `
      <h3>${book.title}</h3>
      <p>Författare: ${book.author}</p>
      <p>Favorit: ${book.favorite ? "⭐ Ja" : "Nej"}</p>
      <button class="toggle-fav-btn">Toggla favorit</button>
      <button class="delete-btn">Radera</button>
      <hr>
    `;

    bookDiv.querySelector(".toggle-fav-btn")
      .addEventListener("click", () => toggleFavorite(book.id, book.favorite));

    bookDiv.querySelector(".delete-btn")
      .addEventListener("click", () => deleteBook(book.id));

    bookList.appendChild(bookDiv);
  });
}


function deleteBook(bookId) {
  const bookRef = ref(db, `Books/${bookId}`);
  remove(bookRef);
}

function toggleFavorite(bookId, currentValue) {
  const bookRef = ref(db, `Books/${bookId}`);
  update(bookRef, { favorite: !currentValue });
}

// Lägger till böcker

bookForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const favorite = favoriteInput.checked;

  if (!title || !author) return;

  push(booksRef, {
    title,
    author,
    favorite,
    created: Date.now()
  });

  bookForm.reset();
});
