const API = "https://openlibrary.org/search.json";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const KEY = "booknest.shelf",
  STATS = "booknest.focus";
let shelf = JSON.parse(localStorage.getItem(KEY) || "[]"),
  filter = "all",
  timerId = null,
  remaining = 25 * 60,
  chosen = 25,
  currentApiResponse = null;
let stats = JSON.parse(
  localStorage.getItem(STATS) || '{"date":"","minutes":0,"sessions":0}',
);
function save() {
  localStorage.setItem(KEY, JSON.stringify(shelf));
  localStorage.setItem(STATS, JSON.stringify(stats));
}
function esc(v = "") {
  const d = document.createElement("div");
  d.textContent = v;
  return d.innerHTML;
}
function keyOf(b) {
  return b.key || b.id;
}
function author(b) {
  return (
    (b.author_name || b.author || ["Unknown author"])[0] || "Unknown author"
  );
}
function year(b) {
  return b.first_publish_year || b.year || "—";
}
function cover(b) {
  return b.cover_i
    ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`
    : "";
}
function isSaved(b) {
  return shelf.some((x) => keyOf(x) === keyOf(b));
}
function toast(text) {
  const e = $("#toast");
  e.textContent = text;
  e.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => e.classList.remove("show"), 2200);
}
function card(b) {
  const saved = isSaved(b),
    src = cover(b),
    id = encodeURIComponent(keyOf(b));
  return `<article class="book"><button class="cover" onclick="details('${id}')">${src ? `<img src="${src}" alt="${esc(b.title)} cover">` : `<span class="fallback">${esc(b.title)}</span>`}</button><h3 title="${esc(b.title)}">${esc(b.title)}</h3><p>${esc(author(b))}</p><div class="book-actions"><span>${year(b)}</span><button class="save ${saved ? "saved" : ""}" onclick="toggleBook('${id}')">${saved ? "✓ Saved" : "+ Save"}</button></div></article>`;
}
function renderBooks(items, title) {
  $("#resultsTitle").textContent = title;
  $("#bookGrid").innerHTML = items.map(card).join("");
  $("#searchEmpty").classList.toggle("hidden", items.length > 0);
}
const popular = [
  {
    key: "/works/OL27448W",
    title: "The Hobbit",
    author_name: ["J. R. R. Tolkien"],
    first_publish_year: 1937,
    cover_i: 8406786,
  },
  {
    key: "/works/OL45883W",
    title: "Pride and Prejudice",
    author_name: ["Jane Austen"],
    first_publish_year: 1813,
    cover_i: 8231856,
  },
  {
    key: "/works/OL82563W",
    title: "The Alchemist",
    author_name: ["Paulo Coelho"],
    first_publish_year: 1988,
    cover_i: 8277987,
  },
  {
    key: "/works/OL66554W",
    title: "Atomic Habits",
    author_name: ["James Clear"],
    first_publish_year: 2018,
    cover_i: 12840609,
  },
  {
    key: "/works/OL262758W",
    title: "Harry Potter and the Philosopher's Stone",
    author_name: ["J. K. Rowling"],
    first_publish_year: 1997,
    cover_i: 10521270,
  },
];
function renderShelf() {
  const books =
    filter === "all"
      ? shelf
      : shelf.filter((b) => (b.status || "want") === filter);
  $("#shelfGrid").innerHTML = books.map(card).join("");
  $("#shelfEmpty").classList.toggle("hidden", books.length > 0);
  $("#savedCount").textContent = shelf.length;
  const next = shelf.find((b) => (b.status || "want") !== "finished");
  $("#nextBook").textContent = next ? next.title : "Save a book to begin.";
  $("#nextBookInfo").textContent = next
    ? `${author(next)} · ${next.status === "reading" ? "Currently reading" : "Waiting on your shelf"}`
    : "Your shelf and focus timer work together.";
}
window.toggleBook = (id) => {
  const decoded = decodeURIComponent(id),
    existing = shelf.find((b) => keyOf(b) === decoded);
  if (existing) {
    shelf = shelf.filter((b) => keyOf(b) !== decoded);
    toast("Removed from your shelf");
  } else {
    const book =
      window.currentBooks.find((b) => keyOf(b) === decoded) ||
      popular.find((b) => keyOf(b) === decoded);
    if (!book) return;
    shelf.unshift({
      ...book,
      status: "want",
      savedAt: new Date().toISOString(),
    });
    toast("Saved to your shelf");
  }
  save();
  renderShelf();
  renderBooks(window.currentBooks || popular, $("#resultsTitle").textContent);
};
window.details = (id) => {
  const decoded = decodeURIComponent(id),
    b =
      (window.currentBooks || []).find((x) => keyOf(x) === decoded) ||
      shelf.find((x) => keyOf(x) === decoded) ||
      popular.find((x) => keyOf(x) === decoded);
  if (!b) return;
  const src = cover(b),
    saved = isSaved(b),
    status = b.status || "want";
  $("#dialogContent").innerHTML =
    `<div class="dialog-book"><div class="cover">${src ? `<img src="${src}" alt="${esc(b.title)} cover">` : `<span class="fallback">${esc(b.title)}</span>`}</div><div><p class="eyebrow">${year(b)} · ${esc(author(b))}</p><h2>${esc(b.title)}</h2><p>${b.first_sentence?.[0] || "Save this book to your shelf and choose when you want to read it."}</p><div class="dialog-actions">${saved ? `<label class="sr-only" for="readingStatus">Reading status</label><select id="readingStatus"><option value="want" ${status === "want" ? "selected" : ""}>Want to read</option><option value="reading" ${status === "reading" ? "selected" : ""}>Reading now</option><option value="finished" ${status === "finished" ? "selected" : ""}>Finished</option></select><button class="solid" onclick="changeStatus('${encodeURIComponent(decoded)}')">Save status</button>` : `<button class="solid" onclick="toggleBook('${encodeURIComponent(decoded)}');document.querySelector('#bookDialog').close()">Save to shelf</button>`}</div></div></div>`;
  $("#bookDialog").showModal();
};
window.changeStatus = (id) => {
  const decoded = decodeURIComponent(id),
    b = shelf.find((x) => keyOf(x) === decoded);
  if (!b) return;
  b.status = $("#readingStatus").value;
  save();
  renderShelf();
  $("#bookDialog").close();
  toast("Reading status updated");
};
$("#searchForm").onsubmit = async (e) => {
  e.preventDefault();
  const q = $("#query").value.trim();
  currentApiResponse = null;
  $("#apiJson").textContent = "";
  $("#viewJson").disabled = true;
  $("#viewJson").title = "Search in progress";
  $("#status").textContent = "Searching Open Library…";
  try {
    const r = await fetch(
      `${API}?q=${encodeURIComponent(q)}&limit=15&fields=key,title,author_name,first_publish_year,cover_i,first_sentence`,
    );
    if (!r.ok) throw Error();
    const data = await r.json();
    currentApiResponse = data;
    $("#apiJson").textContent = JSON.stringify(data, null, 2);
    $("#viewJson").disabled = false;
    $("#viewJson").title = "View the complete Open Library API response";
    window.currentBooks = data.docs || [];
    renderBooks(window.currentBooks, `Results for “${q}”`);
    $("#status").textContent = "Live results loaded";
  } catch {
    $("#status").textContent = "Could not load books";
    $("#viewJson").title = "No API response is available";
    renderBooks([], `Results for “${q}”`);
  }
};
function show(view) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === view));
  $$(".nav").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === view),
  );
  if (view === "shelf") renderShelf();
  window.scrollTo(0, 0);
}
$$(".nav").forEach((b) => (b.onclick = () => show(b.dataset.view)));
$$("[data-go]").forEach((b) => (b.onclick = () => show(b.dataset.go)));
$$(".filter").forEach(
  (b) =>
    (b.onclick = () => {
      filter = b.dataset.filter;
      $$(".filter").forEach((x) => x.classList.toggle("active", x === b));
      renderShelf();
    }),
);
$("#clearShelf").onclick = () => {
  if (!shelf.length) return;
  shelf = [];
  save();
  renderShelf();
  toast("Reading shelf cleared");
};
$(".dialog-close").onclick = () => $("#bookDialog").close();
$("#viewJson").onclick = () => {
  if (currentApiResponse) $("#apiDialog").showModal();
};
$(".api-dialog-close").onclick = () => $("#apiDialog").close();
function renderTimer() {
  const m = Math.floor(remaining / 60),
    s = remaining % 60;
  $("#timer").textContent =
    `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function statDate() {
  return new Date().toISOString().slice(0, 10);
}
function renderStats() {
  if (stats.date !== statDate()) {
    stats = { date: statDate(), minutes: 0, sessions: stats.sessions || 0 };
    save();
  }
  $("#todayMinutes").textContent = stats.minutes;
  $("#sessionCount").textContent = stats.sessions;
}
$("#startTimer").onclick = () => {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    $("#startTimer").textContent = "Resume";
    $("#timerState").textContent = "Timer paused.";
    return;
  }
  timerId = setInterval(() => {
    remaining--;
    renderTimer();
    if (remaining <= 0) {
      clearInterval(timerId);
      timerId = null;
      stats.minutes += chosen;
      stats.sessions++;
      save();
      renderStats();
      $("#startTimer").textContent = "Start";
      $("#timerState").textContent = "Session complete — nice reading.";
      toast("Reading session completed!");
    }
  }, 1000);
  $("#startTimer").textContent = "Pause";
  $("#timerState").textContent = "Stay with the next page.";
};
$("#resetTimer").onclick = () => {
  clearInterval(timerId);
  timerId = null;
  remaining = chosen * 60;
  renderTimer();
  $("#startTimer").textContent = "Start";
  $("#timerState").textContent = "Ready for a calm reading session.";
};
$$(".time").forEach(
  (b) =>
    (b.onclick = () => {
      if (timerId) return toast("Pause the timer before changing it.");
      chosen = Number(b.dataset.minutes);
      remaining = chosen * 60;
      $$(".time").forEach((x) => x.classList.toggle("active", x === b));
      renderTimer();
    }),
);
function addReadButton() {
  const box = $("#dialogContent"),
    heading = box && box.querySelector("h2");
  if (!heading || box.querySelector(".read-online")) return;
  const title = heading.textContent;
  const book = [...(window.currentBooks || []), ...shelf, ...popular].find(
    (item) => item.title === title,
  );
  if (!book || !keyOf(book)) return;
  const actions = box.querySelector(".dialog-actions");
  if (!actions) return;
  const link = document.createElement("a");
  link.className = "solid read-online";
  link.href = "https://openlibrary.org" + keyOf(book);
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Read online ↗";
  if (!actions.querySelector(".read-online")) {
    actions.append(link);
  }
  const note = document.createElement("p");
  note.className = "read-note";
  note.textContent =
    "Opens Open Library in a new tab. Availability depends on the book.";
  if (!box.querySelector(".read-note")) {
    actions.insertAdjacentElement("afterend", note);
  }
}
document.addEventListener("click", (event) => {
  if (event.target.closest(".cover")) setTimeout(addReadButton, 0);
});
window.currentBooks = popular;
renderBooks(popular, "Popular picks");
renderShelf();
renderTimer();
renderStats();
