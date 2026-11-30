(() => {
  const MAX_HOME_POSTS = 3;
  const listEl = document.getElementById("writingList");
  const modal = document.getElementById("subscribeModal");
  const openBtn = document.getElementById("openSubscribeModal");
  const closeBtn = document.getElementById("closeSubscribeModal");

  function renderEmptyState() {
    if (!listEl) return;
    listEl.innerHTML = `
      <div class="writing-empty">
        <p>Fresh essays are on the way. Subscribe to get notified when the first post drops.</p>
      </div>
    `;
  }

  function createArrowIcon() {
    return `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M7 17L17 7M7 7h10v10" />
      </svg>
    `;
  }

  function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value || "";
    return div.innerHTML;
  }

  function renderPosts(posts) {
    if (!listEl) return;
    if (!Array.isArray(posts) || posts.length === 0) {
      renderEmptyState();
      return;
    }

    const items = posts.slice(0, MAX_HOME_POSTS);
    listEl.innerHTML = items
      .map((post) => {
        const metaParts = [post.displayDate, post.readTime].filter(Boolean);
        return `
          <a class="writing-row" href="${escapeHtml(post.link)}" target="_blank" rel="noopener noreferrer">
            <div class="writing-row-meta">${escapeHtml(metaParts.join(" · "))}</div>
            <div class="writing-row-main">
              <h3 class="writing-row-title">${escapeHtml(post.title)}</h3>
              ${post.excerpt ? `<p class="writing-row-excerpt">${escapeHtml(post.excerpt)}</p>` : ""}
            </div>
            <span class="writing-row-arrow">${createArrowIcon()}</span>
          </a>
        `;
      })
      .join("");
  }

  async function loadPosts() {
    if (!listEl) return;
    try {
      const response = await fetch("resources/posts.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Failed to load posts.json");
      const data = await response.json();
      renderPosts(data.posts || []);
    } catch {
      renderEmptyState();
    }
  }

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    openBtn?.focus();
  }

  openBtn?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);

  modal?.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  loadPosts();
})();
