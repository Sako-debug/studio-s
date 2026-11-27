
(() => {
  "use strict";

  const searchInput = document.getElementById("discover-search");
  const filterButtons = document.querySelectorAll(".discover-filter");
  const cards = document.querySelectorAll(".discover-design-card");
  const resultCount = document.getElementById("discover-result-count");
  const noResults = document.getElementById("discover-no-results");

  const STORAGE_KEY = "studioS_discover_favorites";

  let activeCategory = "all";

  function getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveFavorites(favorites) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }

  function updateCards() {
    const search = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    cards.forEach(card => {
      const category = card.dataset.category;
      const searchableText = (
        card.dataset.search + " " +
        card.textContent
      ).toLowerCase();

      const matchesCategory =
        activeCategory === "all" ||
        category === activeCategory;

      const matchesSearch =
        searchableText.includes(search);

      const visible = matchesCategory && matchesSearch;

      card.hidden = !visible;

      if (visible) visibleCount++;
    });

    resultCount.textContent =
      visibleCount + (visibleCount === 1 ? " DESIGN" : " DESIGNS");

    noResults.hidden = visibleCount !== 0;
  }

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;

      filterButtons.forEach(item => {
        item.classList.toggle("active", item === button);
      });

      updateCards();
    });
  });

  searchInput.addEventListener("input", updateCards);

  function updateFavoriteButtons() {
    const favorites = getFavorites();

    document.querySelectorAll(".discover-save").forEach(button => {
      const card = button.closest(".discover-design-card");
      const title = card.querySelector("h3").textContent;
      const saved = favorites.includes(title);

      button.classList.toggle("is-saved", saved);
      button.setAttribute("aria-pressed", String(saved));
      button.textContent = saved ? "♥" : "♡";
    });
  }

  document.querySelectorAll(".discover-save").forEach(button => {
    button.addEventListener("click", () => {
      const card = button.closest(".discover-design-card");
      const title = card.querySelector("h3").textContent;

      let favorites = getFavorites();

      if (favorites.includes(title)) {
        favorites = favorites.filter(item => item !== title);
      } else {
        favorites.push(title);
      }

      saveFavorites(favorites);
      updateFavoriteButtons();
    });
  });

  updateCards();
  updateFavoriteButtons();

})();
