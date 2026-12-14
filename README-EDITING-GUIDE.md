# BookNest editing guide

Open this folder in VS Code. Start with `index.html`, then `styles.css`, then `app.js`.

## index.html — page structure

- `<header class="topbar">` is the navigation at the top.
- `<button class="nav" data-view="...">` changes between Discover, My shelf, and Focus time. Do not change `data-view` unless you also change the matching section id.
- `<section id="discover">` contains the book-search screen.
- `<form id="searchForm">` is the search form. Its `id` is used in JavaScript.
- `<input id="query">` is where the user types a book title or author.
- `<div id="bookGrid">` is empty in HTML; JavaScript creates book cards inside it.
- `<section id="shelf">` contains books saved in browser storage.
- `<section id="focus">` contains the reading timer.
- `<dialog id="bookDialog">` is the popup shown after clicking a book cover.
- `<script src="app.js"></script>` loads all JavaScript. Keep it at the end of `<body>`.

## styles.css — visual design

- `:root` holds reusable colours. Change `--ink`, `--paper`, or `--green` to change the full theme.
- `body` sets the page background, main text colour, and basic font.
- `.topbar` controls the navigation bar.
- `.discover-layout` creates the left reading panel and right search workspace.
- `.discover-aside` styles the dark left panel.
- `.book-grid` uses CSS Grid to arrange book cards in rows.
- `.book` styles a single book card.
- `.cover` sets a fixed cover height and crops images with `object-fit: cover`.
- `.read-online` is the Read / borrow online link. `text-decoration: none` removes its underline.
- `@media (...)` rules make the layout work on smaller phone screens.

## app.js — behaviour

- `const API` stores the Open Library search endpoint.
- `const $` is a short form of `document.querySelector()`.
- `localStorage` saves the reading shelf and timer statistics in the browser.
- `searchForm.onsubmit` runs when the user searches. It uses `fetch()` to call Open Library.
- `renderBooks()` creates search-result cards.
- `toggleBook()` adds or removes a book from the saved shelf.
- `window.details()` creates the book popup.
- `addReadButton()` adds the link that opens the book's Open Library page in a new tab.
- `renderTimer()` updates the countdown text every second.
- `setInterval()` runs the timer repeatedly while it is active.

## Safe edits to try

1. Change the app title text inside `index.html`.
2. Change a colour variable in `styles.css`.
3. Change the default timer from `25` minutes in `app.js`.
4. Change the search placeholder in `index.html`.

Avoid renaming HTML ids such as `searchForm`, `query`, `bookGrid`, or `timer` unless you change the same name in `app.js`.
