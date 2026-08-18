import { games } from "./games";
import { shows } from "./shows";
import { books } from "./books";

function renderTiles(
  listId: string,
  entries: { title: string; tag?: string; note?: string }[],
): void {
  const list = document.getElementById(listId);
  if (!list) return;

  list.innerHTML = entries
    .map((entry) => {
      const tag = entry.tag ? `<span class="tile__tag">${entry.tag}</span>` : "";
      const note = entry.note ? `<span class="tile__note">${entry.note}</span>` : "";
      return `<li class="tile"><span class="tile__title">${entry.title}</span>${tag}${note}</li>`;
    })
    .join("");
}

export function renderContent(): void {
  renderTiles("games-list", games);
  renderTiles("shows-list", shows);
  renderTiles("books-list", books);

  const booksPlaceholder = document.getElementById("books-placeholder");
  if (booksPlaceholder) {
    booksPlaceholder.hidden = books.length > 0;
  }
}
