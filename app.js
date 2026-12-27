(() => {
  const ammanTimeEl = document.getElementById("amman-time");
  const yearEl = document.getElementById("year");
  const filterTabsContainer = document.querySelector(".filter-tabs");
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const filterIndicator = document.querySelector(".filter-tabs__indicator");
  const sections = Array.from(document.querySelectorAll(".dir-section"));
  const filterableItems = Array.from(document.querySelectorAll("[data-groups]"));
  const shortlinksListEl = document.getElementById("shortlinks-list");
  const shareDialog = document.getElementById("share-dialog");
  const openShareBtn = document.getElementById("open-share-btn");
  const closeShareBtn = document.getElementById("close-share-btn");
  const nativeShareBtn = document.getElementById("native-share-btn");
  const toastEl = document.getElementById("toast");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Live Amman local time
  const updateAmmanClock = () => {
    if (!ammanTimeEl) return;
    try {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Amman",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      ammanTimeEl.textContent = formatted;
    } catch (_) {
      ammanTimeEl.textContent = "JO";
    }
  };

  updateAmmanClock();
  setInterval(updateAmmanClock, 30000);

  // Whatever is on top: the share window when it is open, else the page
  const front = () => document.querySelector("dialog[open]") || document.body;

  // Toast feedback
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    // An open dialog covers the page, so the message moves inside it
    front().appendChild(toastEl);
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  };

  // Clipboard helper with fallback for restricted in-app browsers
  const copyText = async (text, toastMessage) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(toastMessage || `Copied ${text}`);
        return true;
      }
    } catch (_) {
      // Fallback below
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    front().appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    textarea.remove();

    if (ok) {
      showToast(toastMessage || `Copied ${text}`);
    } else {
      showToast("This browser blocks copying");
    }
    return ok;
  };

  // Segmented filter rail + sliding indicator
  const positionIndicator = (activeTab) => {
    if (!filterIndicator || !activeTab) return;
    const index = filterTabs.indexOf(activeTab);
    if (index < 0) return;
    const width = activeTab.offsetWidth;
    const offset = activeTab.offsetLeft - 4;
    filterIndicator.style.width = `${width}px`;
    filterIndicator.style.transform = `translateX(${offset}px)`;
  };

  const applyFilter = (group) => {
    filterableItems.forEach((item) => {
      if (group === "all") {
        item.hidden = false;
        return;
      }
      const groups = (item.dataset.groups || "").split(/\s+/).filter(Boolean);
      item.hidden = !groups.includes(group);
    });

    sections.forEach((section) => {
      const items = section.querySelectorAll("[data-groups]");
      const anyVisible = Array.from(items).some((el) => !el.hidden);
      section.hidden = !anyVisible;
    });

    document.querySelectorAll(".grid-2").forEach((grid) => {
      const visibleCount = Array.from(grid.children).filter((el) => !el.hidden).length;
      grid.classList.toggle("grid-2--single", visibleCount === 1);
    });
  };

  const selectTab = (tab) => {
    if (!tab) return;
    filterTabs.forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    positionIndicator(tab);
    applyFilter(tab.dataset.filter || "all");
  };

  const pick = (tab) => {
    selectTab(tab);
    // Tapped from further down: go back to where the list starts
    const rail = tab.closest(".filter-bar");
    const list = rail.nextElementSibling;
    const listTop = sections.find((s) => !s.hidden) || list;
    const gap = listTop.getBoundingClientRect().top - rail.getBoundingClientRect().bottom;
    if (gap < 0) window.scrollBy({ top: gap - 24, behavior: "instant" });
  };

  filterTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      // Where the browser can, the cards glide to their new places
      if (document.startViewTransition && !still) document.startViewTransition(() => pick(tab));
      else pick(tab);
    });

    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const next = filterTabs[(idx + 1) % filterTabs.length];
        next.focus();
        selectTab(next);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prev = filterTabs[(idx - 1 + filterTabs.length) % filterTabs.length];
        prev.focus();
        selectTab(prev);
      }
    });
  });

  if (filterTabsContainer) {
    const initial = filterTabs.find((t) => t.classList.contains("is-active")) || filterTabs[0];
    positionIndicator(initial);
    window.addEventListener("resize", () => {
      const current = filterTabs.find((t) => t.classList.contains("is-active"));
      positionIndicator(current);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const current = filterTabs.find((t) => t.classList.contains("is-active"));
        positionIndicator(current);
      });
    }
  }

  // Render featured short links from redirect.js
  if (shortlinksListEl && Array.isArray(window.NOOR_FEATURED_SLUGS)) {
    const fragment = document.createDocumentFragment();
    window.NOOR_FEATURED_SLUGS.forEach(({ slug, label }) => {
      const li = document.createElement("li");
      
      const info = document.createElement("div");
      
      const link = document.createElement("a");
      link.href = `/${slug}`;
      link.textContent = `go.bynoor.io/${slug}`;

      const desc = document.createElement("span");
      desc.textContent = label;

      info.appendChild(link);
      info.appendChild(desc);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.textContent = "Copy";
      copyBtn.dataset.copy = `https://go.bynoor.io/${slug}`;
      copyBtn.dataset.toast = `Copied go.bynoor.io/${slug}`;
      copyBtn.setAttribute("aria-label", `Copy https://go.bynoor.io/${slug}`);

      li.appendChild(info);
      li.appendChild(copyBtn);
      fragment.appendChild(li);
    });
    shortlinksListEl.appendChild(fragment);
  }

  // Delegated copy handler for email, share sheet, and short-links
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-copy]");
    if (!btn) return;
    const text = btn.getAttribute("data-copy");
    if (!text) return;
    copyText(text, btn.getAttribute("data-toast"));
  });

  // Count bookings and link taps in Analytics
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || typeof window.gtag !== "function") return;
    if (link.href.startsWith("https://cal.com/")) window.gtag("event", "book_call", { place: link.dataset.place || "page" });
    else if (link.hostname !== location.hostname) window.gtag("event", "open_link", { link: link.href });
  });

  // Each part of a section arrives in reading order, once
  const parts = Array.from(document.querySelectorAll(".head, .card, .channel, .want, .tile, .closing"));
  if ("IntersectionObserver" in window && !still) {
    const seen = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }, n) => {
        target.style.setProperty("--wait", `${n * 70}ms`);
        target.classList.add("is-in");
        seen.unobserve(target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    parts.forEach((part) => seen.observe(part));
  } else {
    parts.forEach((part) => part.classList.add("is-in"));
  }

  // Share & QR bottom sheet dialog
  if (shareDialog && openShareBtn) {
    openShareBtn.addEventListener("click", () => {
      if (typeof shareDialog.showModal === "function") {
        shareDialog.showModal();
      }
    });

    if (closeShareBtn) {
      closeShareBtn.addEventListener("click", () => shareDialog.close());
    }

    shareDialog.addEventListener("click", (event) => {
      if (event.target === shareDialog) {
        shareDialog.close();
      }
    });

    if (nativeShareBtn && typeof navigator.share === "function") {
      nativeShareBtn.hidden = false;
      nativeShareBtn.addEventListener("click", async () => {
        try {
          await navigator.share({
            title: "Mohammad Noor · go.bynoor.io",
            text: "Everything important by Mohammad Noor — portfolio, live AI builds, courses & booking.",
            url: "https://go.bynoor.io/",
          });
        } catch (_) {
          // User cancelled share sheet
        }
      });
    }
  }
})();
