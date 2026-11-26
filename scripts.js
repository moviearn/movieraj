/* =========================================================
   UNIVERSAL MULTI-TAG HELPERS (Works with Array or String)
   ========================================================= */
function toList(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean);
  return String(val).split(",").map(v => v.trim()).filter(Boolean);
}

function hasTag(fieldVal, targetTag) {
  const target = String(targetTag || "").trim().toLowerCase();
  if (!target || target === "all") return true;
  return toList(fieldVal).some(item => item.toLowerCase() === target);
}

function getMovieEntries() {
  return Object.entries(MOVIES_DB || {});
}

function createMovieCardHTML([slug, m]) {
  const langs = toList(m.languages || m.language);
  const dirs = toList(m.directors || m.director);
  const heroes = toList(m.heroes || m.hero);

  const langBadge = langs.length > 1 ? `${langs[0]} +${langs.length - 1}` : (langs[0] || "Telugu");
  const subText = dirs.length ? `Dir: ${dirs.join(", ")}` : heroes.join(", ");

  return `
    <a href="movie.html?id=${slug}" class="movie-card">
      <div class="poster-box">
        <span class="badge-lang">${langBadge}</span>
        <span class="badge-year">${m.year || "2026"}</span>
        <img src="${m.poster}" alt="${m.title}" loading="lazy">
      </div>
      <div class="card-info">
        <div class="card-title">${m.title}</div>
        <div class="card-sub">${subText}</div>
      </div>
    </a>
  `;
}

/* =========================================================
   AUTO PAGE ENGINE (Runs automatically on every linked page)
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {

    // 0. UNIVERSAL MOBILE NAVBAR MENU (Closes on outside click & link click)
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.remove("open");
      menuToggle.textContent = "☰ Menu";
    };

    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation(); // Prevents immediate outside-click trigger
      const isOpen = mobileMenu.classList.toggle("open");
      menuToggle.textContent = isOpen ? "✕ Close" : "☰ Menu";
    });

    // Close menu when clicking anywhere outside the navbar/menu
    document.addEventListener("click", (e) => {
      if (
        mobileMenu.classList.contains("open") &&
        !mobileMenu.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });

    // Close menu when clicking any link inside the menu
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // 0B. AUTO-RENDER ALL 34 GENRES (Works on index.html if #genresWrap exists)
  const genresWrap = document.getElementById("genresWrap");
  if (genresWrap) {
    const GENRES_LIST = [
      "Action", "Adult", "Adventure", "Animation", "Biography", "Comedy", "Crime",
      "Dark", "Documentary", "Drama", "Erotic", "Family", "Fantasy", "Game-Show",
      "Historical", "History", "Horror", "Music", "Musical", "Mystery", "News",
      "Political", "Reality-TV", "Religious", "Romance", "Romantic", "Sci-Fi",
      "Social", "Sport", "Suspense", "Talk-Show", "Thriller", "War", "Western"
    ];
    genresWrap.innerHTML = GENRES_LIST.map(g =>
      `<button class="genre-chip" onclick="filterByGenre('${g}', this)">${g}</button>`
    ).join("");
  }


  
  const params = new URLSearchParams(window.location.search);


  
  // 1. AUTO-RUN ON INDEX.HTML (Home Page)
  const latestGrid = document.getElementById("latestGrid");
  if (latestGrid) {
    const allMovies = getMovieEntries();
    let filtered = [...allMovies];
    let visibleCount = 10;

    const headingEl = document.getElementById("releasesHeading");
    const resetBtn = document.getElementById("resetFilterBtn");
    const olderBtn = document.getElementById("olderBtn");
    const searchInput = document.getElementById("searchInput");

    function renderGrid() {
      const slice = filtered.slice(0, visibleCount);
      if (slice.length === 0) {
        latestGrid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#9ca3af; padding:24px 0;">No movies found.</p>`;
        if (olderBtn) olderBtn.style.display = "none";
        return;
      }
      latestGrid.innerHTML = slice.map(createMovieCardHTML).join("");
      if (olderBtn) olderBtn.style.display = visibleCount < filtered.length ? "inline-block" : "none";
    }

    // Expose global filter functions for buttons in index.html
    window.loadMoreMovies = () => {
      visibleCount += 10;
      renderGrid();
    };

    window.applySearch = () => {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      filtered = allMovies.filter(([, m]) => {
        const pool = [
          m.title, m.cast, m.year,
          ...toList(m.languages || m.language),
          ...toList(m.heroes || m.hero),
          ...toList(m.directors || m.director),
          ...toList(m.genres),
          ...toList(m.ottPlatforms || m.ottName)
        ].filter(Boolean).join(" ").toLowerCase();
        return pool.includes(q);
      });
      visibleCount = 10;
      if (headingEl) headingEl.textContent = q ? `Search Results for "${q}"` : "Latest Releases";
      if (resetBtn) resetBtn.style.display = q ? "inline-block" : "none";
      renderGrid();
    };

    window.filterByYear = (year) => {
      document.querySelectorAll(".year-btn").forEach(b => b.classList.toggle("active", b.textContent.trim() === String(year)));
      filtered = allMovies.filter(([, m]) => String(m.year) === String(year));
      visibleCount = 10;
      if (headingEl) headingEl.textContent = `${year} Movies`;
      if (resetBtn) resetBtn.style.display = "inline-block";
      renderGrid();
      document.getElementById("releasesSection")?.scrollIntoView({ behavior: "smooth" });
    };

    window.filterByGenre = (genre, btnEl) => {
      document.querySelectorAll(".genre-chip").forEach(c => c.classList.remove("active"));
      if (btnEl) btnEl.classList.add("active");
      filtered = allMovies.filter(([, m]) => hasTag(m.genres, genre));
      visibleCount = 10;
      if (headingEl) headingEl.textContent = `${genre} Movies`;
      if (resetBtn) resetBtn.style.display = "inline-block";
      renderGrid();
      document.getElementById("releasesSection")?.scrollIntoView({ behavior: "smooth" });
    };

    window.resetFilters = () => {
      if (searchInput) searchInput.value = "";
      document.querySelectorAll(".year-btn, .genre-chip").forEach(el => el.classList.remove("active"));
      filtered = [...allMovies];
      visibleCount = 10;
      if (headingEl) headingEl.textContent = "Latest Releases";
      if (resetBtn) resetBtn.style.display = "none";
      renderGrid();
    };

    if (searchInput) searchInput.addEventListener("input", window.applySearch);
    renderGrid();

    // Render 10 Recent Titles List
    const recentList = document.getElementById("recentTitlesList");
    if (recentList) {
      recentList.innerHTML = allMovies.slice(0, 10).map(([slug, m]) => {
        const langs = toList(m.languages || m.language).join(", ");
        return `
          <a href="movie.html?id=${slug}" class="title-row">
            <span>${m.title} (${m.year || "2026"}) — Director, Cast &amp; Synopsis</span>
            <span class="tag">${langs || "Indian"}</span>
          </a>
        `;
      }).join("");
    }
  }

  // 2. AUTO-RUN ON LANGUAGES.HTML
  const langGrid = document.getElementById("langGrid");
  if (langGrid) {
    const initialLang = params.get("lang") || "ALL";
    window.renderByLanguage = (lang) => {
      document.querySelectorAll(".lang-tab").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.lang.toLowerCase() === lang.toLowerCase());
      });
      const heading = document.getElementById("pageHeading");
      if (heading) heading.textContent = lang === "ALL" ? "All Indian Movies" : `Latest ${lang} Movies`;

      const filtered = getMovieEntries().filter(([, m]) => hasTag(m.languages || m.language, lang));
      langGrid.innerHTML = filtered.length
        ? filtered.map(createMovieCardHTML).join("")
        : `<p style="grid-column:1/-1; color:#9ca3af;">No ${lang} movies added yet.</p>`;
    };

    document.getElementById("langTabs")?.addEventListener("click", (e) => {
      if (e.target.classList.contains("lang-tab")) window.renderByLanguage(e.target.dataset.lang);
    });
    window.renderByLanguage(initialLang);
  }

  // 3. AUTO-RUN ON MOVIE.HTML (Movie Detail + Multi-Tag Related Movies)
  const detailContainer = document.getElementById("movieDetailPage");
  if (detailContainer) {
    const id = params.get("id") || Object.keys(MOVIES_DB)[0];
    const movie = MOVIES_DB[id];

    if (movie) {
      const langs = toList(movie.languages || movie.language);
      const dirs = toList(movie.directors || movie.director);
      const heroes = toList(movie.heroes || movie.hero);
      const genres = toList(movie.genres);
      const otts = toList(movie.ottPlatforms || movie.ottName);

      document.title = `${movie.title} (${movie.year}) — Director, Cast, Synopsis & OTT`;
      const setTxt = (elId, val) => { const el = document.getElementById(elId); if (el) el.textContent = val; };

      setTxt("title", `${movie.title} (${movie.year})`);
      setTxt("director", dirs.join(", "));
      setTxt("cast", movie.cast || heroes.join(", "));
      setTxt("languages", langs.join(", "));
      setTxt("genres", genres.join(", "));
      setTxt("ottBadge", otts.join(", ") || "In Theatres");
      setTxt("synopsis", movie.synopsis);

      const posterEl = document.getElementById("poster");
      if (posterEl) posterEl.src = movie.poster;

      const trailerBtn = document.getElementById("trailerBtn");
      if (trailerBtn) trailerBtn.href = movie.trailerUrl || "https://www.youtube.com";

      const ottBtn = document.getElementById("ottBtn");
      if (ottBtn) ottBtn.href = `redirect.html?id=${id}`;

      // Render Multi-Tag Related Movies
      const relContainer = document.getElementById("relatedSections");
      if (relContainer) {
        const others = getMovieEntries().filter(([slug]) => slug !== id);
        const sections = [
          {
            title: heroes[0] ? `More ${heroes[0]} Movies` : "More Star Movies",
            items: others.filter(([, m]) => toList(m.heroes || m.hero).some(h => heroes.map(x => x.toLowerCase()).includes(h.toLowerCase())))
          },
          {
            title: genres[0] ? `More ${genres[0]} Movies` : "Related Genre Movies",
            items: others.filter(([, m]) => toList(m.genres).some(g => genres.map(x => x.toLowerCase()).includes(g.toLowerCase())))
          },
          {
            title: langs[0] ? `Latest ${langs[0]} Movies` : "More Regional Movies",
            items: others.filter(([, m]) => toList(m.languages || m.language).some(l => langs.map(x => x.toLowerCase()).includes(l.toLowerCase())))
          },
          {
            title: `More ${movie.year} Releases`,
            items: others.filter(([, m]) => String(m.year) === String(movie.year))
          }
        ];

        relContainer.innerHTML = sections.map(sec => {
          if (!sec.items.length) return "";
          return `
            <div class="rel-group">
              <h3>${sec.title}</h3>
              <div class="movie-grid">${sec.items.slice(0, 6).map(createMovieCardHTML).join("")}</div>
            </div>
          `;
        }).join("");
      }
    }
  }

  // 4. AUTO-RUN ON REDIRECT.HTML (10-Second OTT Verification Timer)
  const countdownEl = document.getElementById("countdown");
  if (countdownEl) {
    const id = params.get("id") || Object.keys(MOVIES_DB)[0];
    const movie = MOVIES_DB[id];
    const ottLabel = movie ? toList(movie.ottPlatforms || movie.ottName).join(" / ") : "Official OTT";
    const targetUrl = (movie && /^https?:\/\//i.test(movie.ottUrl)) ? movie.ottUrl : "https://www.youtube.com";

    const titleEl = document.getElementById("movieTitle");
    const badgeEl = document.getElementById("ottNameBadge");
    const statusEl = document.getElementById("statusText");
    const goBtn = document.getElementById("goBtn");

    if (titleEl && movie) titleEl.textContent = movie.title;
    if (badgeEl) badgeEl.textContent = `Platform: ${ottLabel}`;
    if (goBtn) {
      goBtn.textContent = `Watch on ${ottLabel}`;
      goBtn.onclick = () => { window.location.href = targetUrl; };
    }

    let timeLeft = 10;
    const timer = setInterval(() => {
      timeLeft--;
      countdownEl.textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(timer);
        countdownEl.style.display = "none";
        if (statusEl) statusEl.textContent = `Verified! Click below to open ${ottLabel}.`;
        if (goBtn) goBtn.style.display = "block";
      }
    }, 1000);
  }
});
        
