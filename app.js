/* ================= PIXORA app ================= */
(function () {
  "use strict";

  /* ---------- i18n ---------- */
  const I18N = {
    ar: {
      dir: "rtl", lang: "ar",
      home: "الرئيسية", cats: "الأقسام", favorites: "المفضلة", recent: "آخر ما لعبت",
      admin: "لوحة التحكم", search: "ابحث عن لعبة…", play: "العب دلوقتي", playNow: "العب",
      featured: "لعبة مميزة", allGames: "كل الألعاب", showMore: "شوف أكتر", loading: "بيحمّل…",
      threeD: "ثلاثية الأبعاد 3D", puzzle: "ألغاز", racing: "سباق", newGames: "أضيفت حديثًا",
      mostPlayed: "الأكثر لعبًا عندك", fullscreen: "ملء الشاشة", share: "مشاركة", refresh: "إعادة تحميل",
      aboutGame: "عن اللعبة", howTo: "طريقة اللعب", related: "ألعاب شبهها", results: "نتائج البحث",
      noResults: "مفيش نتائج. جرّب كلمة تانية.", noFavs: "لسه مضفتش ألعاب للمفضلة.",
      noRecent: "لسه مالعبتش حاجة. ابدأ من الرئيسية.", games: "لعبة", added: "مضاف",
      copied: "تم نسخ اللينك", favAdded: "اتضافت للمفضلة", favRemoved: "اتشالت من المفضلة",
      footNote: "PIXORA بوابة ألعاب مجانية تلعب فورًا في المتصفح، من غير تحميل ومن غير تسجيل. الألعاب مقدَّمة من مزوّدين خارجيين وبتفتح في مشغّل محمي.",
      catAll: "الكل", back: "رجوع", catPage: "قسم", searchTitle: "بحث", picks: "مختارة لك",
      yourStats: "إحصائياتك", playedCount: "لعبة لعبتها", totalPlays: "مرات اللعب",
      favCount: "في المفضلة", tapToPlay: "دوس على أي لعبة وتبدأ على طول"
    },
    en: {
      dir: "ltr", lang: "en",
      home: "Home", cats: "Categories", favorites: "Favorites", recent: "Recently played",
      admin: "Admin", search: "Search games…", play: "Play now", playNow: "Play",
      featured: "Featured game", allGames: "All games", showMore: "Show more", loading: "Loading…",
      threeD: "3D games", puzzle: "Puzzle", racing: "Racing", newGames: "New arrivals",
      mostPlayed: "Your most played", fullscreen: "Fullscreen", share: "Share", refresh: "Reload",
      aboutGame: "About this game", howTo: "How to play", related: "Related games", results: "Search results",
      noResults: "No results. Try another word.", noFavs: "No favorites yet.",
      noRecent: "Nothing played yet. Start from the home page.", games: "games", added: "Added",
      copied: "Link copied", favAdded: "Added to favorites", favRemoved: "Removed from favorites",
      footNote: "PIXORA is a free browser games portal. No downloads, no sign-up. Games are served by third-party providers in a sandboxed player.",
      catAll: "All", back: "Back", catPage: "Category", searchTitle: "Search", picks: "Picked for you",
      yourStats: "Your stats", playedCount: "games played", totalPlays: "total plays",
      favCount: "in favorites", tapToPlay: "Tap any game and it starts right away"
    }
  };

  const CATS = {
    Puzzle: ["ألغاز", "Puzzle"], Hypercasual: ["سريعة", "Quick"], Arcade: ["أركيد", "Arcade"],
    Racing: ["سباق", "Racing"], Adventure: ["مغامرات", "Adventure"], Shooting: ["تصويب", "Shooting"],
    Sports: ["رياضة", "Sports"], Girls: ["بنات", "Girls"], Clicker: ["كليكر", "Clicker"],
    Action: ["أكشن", "Action"], "3D": ["ثلاثي الأبعاد", "3D"], Multiplayer: ["أونلاين", "Multiplayer"],
    Stickman: ["ستيكمان", "Stickman"], Boys: ["أولاد", "Boys"], Cooking: ["طبخ", "Cooking"],
    Soccer: ["كورة", "Soccer"], ".IO": ["دوت آيو", ".io"], "2 Player": ["لاعبين", "2 Player"],
    AI: ["ذكاء اصطناعي", "AI"], Dressup: ["تلبيس", "Dress Up"], Simulation: ["محاكاة", "Simulation"],
    Strategy: ["استراتيجية", "Strategy"], Board: ["طاولة", "Board"], Card: ["كروت", "Cards"],
    Educational: ["تعليمي", "Educational"], Horror: ["رعب", "Horror"], Fighting: ["قتال", "Fighting"],
    Platform: ["منصات", "Platform"], Runner: ["جري", "Runner"], Matching: ["توصيل", "Matching"],
    Bubble: ["فقاعات", "Bubble"], TowerDefense: ["دفاع", "Tower Defense"], Idle: ["خاملة", "Idle"],
    Kids: ["أطفال", "Kids"], Mahjong: ["ماهجونج", "Mahjong"], Jigsaw: ["بازل", "Jigsaw"],
    Differences: ["اختلافات", "Differences"], Escape: ["هروب", "Escape"], Physics: ["فيزياء", "Physics"]
  };

  const KEY = {
    lang: "pixora.lang", fav: "pixora.fav", recent: "pixora.recent",
    admin: "pixora.admin.v1", stats: "pixora.stats.v1"
  };

  const $ = (s, r) => (r || document).querySelector(s);
  const app = $("#app");
  let LANG = localStorage.getItem(KEY.lang) || "ar";
  const T = () => I18N[LANG] || I18N.ar;
  let GAMES = [];          // merged catalogue
  let BY_ID = new Map();
  let READY = false;
  let PAGE = 1;

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { }
  }
  function catName(c) {
    const m = CATS[c];
    if (m) return LANG === "ar" ? m[0] : m[1];
    return c || "";
  }
  function is3D(g) {
    return g.c === "3D" || /(^|,\s*)(3D|WebGL)(,|$)/i.test(g.g || "");
  }
  function toast(msg) {
    const el = $("#toast"); if (!el) return;
    el.textContent = msg; el.classList.add("show");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 1800);
  }
  function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }
  function trimText(s, n) {
    s = String(s || "").trim();
    if (s.length <= n) return s;
    const cut = s.slice(0, n);
    const i = cut.lastIndexOf(" ");
    return (i > n * 0.6 ? cut.slice(0, i) : cut).replace(/[\s,;:.]+$/, "") + "…";
  }
  function thumb(g) {
    return g.h || "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#12151f"/></svg>');
  }

  /* ---------- overrides (published + local admin) ---------- */
  let PUBLISHED = null;
  function adminState() {
    return readJSON(KEY.admin, { hidden: [], featured: [], edits: {}, custom: [], catHidden: [], catNames: {} });
  }
  function applyOverrides(list) {
    const A = adminState();
    const hidden = new Set([...(A.hidden || []), ...((PUBLISHED && PUBLISHED.hidden) || [])]);
    const edits = Object.assign({}, (PUBLISHED && PUBLISHED.edits) || {}, A.edits || {});
    const extraFeat = new Set([...((PUBLISHED && PUBLISHED.featured) || []), ...(A.featured || [])]);
    const custom = [].concat((PUBLISHED && PUBLISHED.custom) || [], A.custom || []);
    const out = [];
    for (const g of list) {
      if (hidden.has(g.i)) continue;
      const e = edits[g.i];
      const merged = e ? Object.assign({}, g, e) : g;
      if (extraFeat.has(g.i)) merged.f = true;
      out.push(merged);
    }
    for (const c of custom) { if (!hidden.has(c.i)) out.push(Object.assign({ f: false }, c)); }
    const catHidden = new Set([...((PUBLISHED && PUBLISHED.catHidden) || []), ...(A.catHidden || [])]);
    return out.filter(g => !catHidden.has(g.c));
  }

  /* ---------- stats + personal lists ---------- */
  function stats() { return readJSON(KEY.stats, { plays: {}, total: 0 }); }
  function trackPlay(id) {
    const s = stats(); s.plays[id] = (s.plays[id] || 0) + 1; s.total = (s.total || 0) + 1;
    writeJSON(KEY.stats, s);
    let r = readJSON(KEY.recent, []).filter(x => x !== id); r.unshift(id);
    writeJSON(KEY.recent, r.slice(0, 40));
  }
  function favs() { return readJSON(KEY.fav, []); }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(id) {
    let f = favs(); const had = f.indexOf(id) >= 0;
    f = had ? f.filter(x => x !== id) : [id].concat(f);
    writeJSON(KEY.fav, f); toast(had ? T().favRemoved : T().favAdded); return !had;
  }

  /* ---------- card / grid markup ---------- */
  function cardHTML(g) {
    const badge = is3D(g) ? `<span class="card-badge g3d">3D</span>`
      : (g.f ? `<span class="card-badge">★</span>` : "");
    return `<a class="card" href="#/game/${encodeURIComponent(g.i)}" data-id="${esc(g.i)}">
      <div class="card-thumb">
        ${badge}
        <img src="${esc(thumb(g))}" alt="${esc(g.t)}" loading="lazy" decoding="async"
             onerror="this.style.opacity=0">
        <div class="card-play"><i><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></i></div>
      </div>
      <div class="card-body">
        <h3 class="card-title">${esc(g.t)}</h3>
        <div class="card-cat">${esc(catName(g.c))}</div>
      </div>
    </a>`;
  }
  function railHTML(title, games, moreHref) {
    if (!games.length) return "";
    return `<section class="section">
      <div class="sec-head"><h2><span class="dot"></span>${esc(title)}</h2>
      ${moreHref ? `<a class="more" href="${moreHref}">${esc(T().showMore)} ›</a>` : ""}</div>
      <div class="rail">${games.slice(0, 14).map(cardHTML).join("")}</div>
    </section>`;
  }
  function gridHTML(games, limit) {
    return `<div class="grid" id="grid">${games.slice(0, limit).map(cardHTML).join("")}</div>`;
  }

  /* ---------- data ---------- */
  async function loadData() {
    const shards = await Promise.all([
      fetch("games-1.json", { cache: "no-cache" }).then(r => r.json()),
      fetch("games-2.json", { cache: "no-cache" }).then(r => r.json()).catch(() => ({ games: [] })),
      fetch("games-3.json", { cache: "no-cache" }).then(r => r.json()).catch(() => ({ games: [] })),
      fetch("games-4.json", { cache: "no-cache" }).then(r => r.json()).catch(() => ({ games: [] })),
      fetch("overrides.json", { cache: "no-cache" }).then(r => r.json()).catch(() => null)
    ]);
    const pub = shards[4];
    PUBLISHED = pub && pub.overrides ? pub.overrides : pub;
    const rows = [].concat(shards[0].games || [], shards[1].games || [], shards[2].games || [], shards[3].games || []);
    const featSet = new Set(shards[0].featured || []);
    const raw = rows.map(g => {
      const slug = g[0];
      return {
        i: slug, t: g[1], c: g[2], g: g[3] || "",
        u: "https://html5.gamemonetize.co/" + slug + "/",
        h: "https://img.gamemonetize.com/" + slug + "/512x384.jpg",
        d: g[4] || "", f: featSet.has(slug)
      };
    });
    GAMES = applyOverrides(raw);
    BY_ID = new Map(GAMES.map(g => [g.i, g]));
    READY = true;
    return { games: GAMES };
  }

  /* ---------- views ---------- */
  function viewHome(meta) {
    const feat = GAMES.filter(g => g.f);
    const hero = feat[0] || GAMES[0];
    const threeD = GAMES.filter(is3D);
    const puzzle = GAMES.filter(g => g.c === "Puzzle");
    const racing = GAMES.filter(g => g.c === "Racing");
    const newest = GAMES.slice().sort((a, b) => (Number(b.i) || 0) - (Number(a.i) || 0)).slice(0, 30);
    const s = stats();
    const mine = Object.keys(s.plays || {}).map(id => BY_ID.get(id)).filter(Boolean)
      .sort((a, b) => (s.plays[b.i] || 0) - (s.plays[a.i] || 0));

    return `
    ${hero ? `<section class="hero">
      <div class="hero-bg"><img src="${esc(thumb(hero))}" alt=""></div>
      <div class="hero-body">
        <span class="hero-tag">★ ${esc(T().featured)}</span>
        <h1>${esc(hero.t)}</h1>
        <p>${esc(trimText(hero.d, 180) || T().tapToPlay)}</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#/game/${encodeURIComponent(hero.i)}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>${esc(T().play)}
          </a>
          <a class="btn btn-ghost" href="#/cat/${encodeURIComponent(hero.c)}">${esc(catName(hero.c))}</a>
        </div>
        <div class="hero-meta">
          <span class="chip-mini">${esc(fmt(GAMES.length))} ${esc(T().games)}</span>
          <span class="chip-mini">${esc(fmt(threeD.length))} 3D</span>
          <span class="chip-mini">${esc(T().tapToPlay)}</span>
        </div>
      </div>
    </section>` : ""}

    <div class="cats" id="cats">${catChips("")}</div>

    ${railHTML(T().mostPlayed, mine, "#/recent")}
    ${railHTML(T().threeD, threeD, "#/cat/3D")}
    ${railHTML(T().puzzle, puzzle, "#/cat/Puzzle")}
    ${railHTML(T().racing, racing, "#/cat/Racing")}

    <section class="section">
      <div class="sec-head"><h2><span class="dot"></span>${esc(T().allGames)}</h2>
        <span class="more">${esc(fmt(GAMES.length))} ${esc(T().games)}</span></div>
      ${gridHTML(GAMES, 72)}
      <div class="more-wrap"><button class="btn btn-ghost loadmore" id="moreBtn">${esc(T().showMore)}</button></div>
    </section>`;
  }

  function catGames(cat) {
    return cat === "3D" ? GAMES.filter(is3D) : GAMES.filter(g => g.c === cat);
  }
  function catChips(active) {
    const counts = {};
    GAMES.forEach(g => { if (!is3D(g)) counts[g.c] = (counts[g.c] || 0) + 1; });
    counts["3D"] = GAMES.filter(is3D).length;
    const order = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 16);
    return `<a class="cat-chip ${active === "" ? "on" : ""}" href="#/">${esc(T().catAll)}</a>` +
      order.map(c => `<a class="cat-chip ${active === c ? "on" : ""}" href="#/cat/${encodeURIComponent(c)}">
        ${esc(catName(c))} <span class="n">${esc(fmt(counts[c]))}</span></a>`).join("");
  }

  function viewCategory(cat) {
    const list = catGames(cat);
    return `<div class="crumbs"><a href="#/">${esc(T().home)}</a><span class="sep">/</span>
      <span>${esc(catName(cat))}</span></div>
      <div class="cats">${catChips(cat)}</div>
      <section class="section">
        <div class="sec-head"><h2><span class="dot"></span>${esc(catName(cat))}</h2>
          <span class="more">${esc(fmt(list.length))} ${esc(T().games)}</span></div>
        ${list.length ? gridHTML(list, 72) : `<div class="empty"><div class="em">🎮</div>${esc(T().noResults)}</div>`}
        ${list.length > 72 ? `<div class="more-wrap"><button class="btn btn-ghost loadmore" id="moreBtn">${esc(T().showMore)}</button></div>` : ""}
      </section>`;
  }

  function viewList(title, list, emptyMsg) {
    return `<div class="crumbs"><a href="#/">${esc(T().home)}</a><span class="sep">/</span><span>${esc(title)}</span></div>
      <section class="section">
        <div class="sec-head"><h2><span class="dot"></span>${esc(title)}</h2>
          <span class="more">${esc(fmt(list.length))}</span></div>
        ${list.length ? gridHTML(list, 200) : `<div class="empty"><div class="em">🎮</div>${esc(emptyMsg)}</div>`}
      </section>`;
  }

  function viewCats() {
    const counts = {};
    GAMES.forEach(g => { if (!is3D(g)) counts[g.c] = (counts[g.c] || 0) + 1; });
    counts["3D"] = GAMES.filter(is3D).length;
    const order = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    return `<div class="crumbs"><a href="#/">${esc(T().home)}</a><span class="sep">/</span><span>${esc(T().cats)}</span></div>
      <section class="section"><div class="sec-head"><h2><span class="dot"></span>${esc(T().cats)}</h2></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">
      ${order.map(c => `<a class="card" href="#/cat/${encodeURIComponent(c)}" style="padding:18px 16px;background:var(--grad-soft)">
        <div style="font-weight:800;font-size:15px">${esc(catName(c))}</div>
        <div style="color:var(--muted);font-size:12px;margin-top:4px">${esc(fmt(counts[c]))} ${esc(T().games)}</div>
      </a>`).join("")}</div></section>`;
  }

  function viewSearch(q) {
    const term = q.toLowerCase().trim();
    const list = term ? GAMES.filter(g =>
      g.t.toLowerCase().includes(term) ||
      (g.g || "").toLowerCase().includes(term) ||
      catName(g.c).toLowerCase().includes(term)) : [];
    return `<div class="crumbs"><a href="#/">${esc(T().home)}</a><span class="sep">/</span>
      <span>${esc(T().searchTitle)}: ${esc(q)}</span></div>
      <section class="section"><div class="sec-head"><h2><span class="dot"></span>${esc(T().results)}</h2>
      <span class="more">${esc(fmt(list.length))}</span></div>
      ${list.length ? gridHTML(list, 120) : `<div class="empty"><div class="em">🔍</div>${esc(T().noResults)}</div>`}</section>`;
  }

  function viewGame(g) {
    const related = GAMES.filter(x => x.c === g.c && x.i !== g.i).slice(0, 14);
    const fav = isFav(g.i);
    const steps = (g.d || "").split(/\n+/).filter(Boolean);
    return `<div class="game-view">
      <div class="crumbs"><a href="#/">${esc(T().home)}</a><span class="sep">/</span>
        <a href="#/cat/${encodeURIComponent(g.c)}">${esc(catName(g.c))}</a><span class="sep">/</span>
        <span>${esc(g.t)}</span></div>

      <div class="player-shell" id="playerShell">
        <div class="player-load" id="playerLoad"><div class="spinner"></div></div>
        <iframe id="gameFrame" data-id="${esc(g.i)}" src="${esc(g.u)}" title="${esc(g.t)}"
          allow="autoplay; fullscreen; gamepad; clipboard-write" allowfullscreen
          referrerpolicy="no-referrer-when-downgrade" loading="eager"></iframe>
      </div>

      <div class="player-bar">
        <button class="pill-btn" id="fsBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>${esc(T().fullscreen)}</button>
        <button class="pill-btn ${fav ? "on" : ""}" id="favBtn"><svg viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/></svg><span id="favLabel">${esc(T().favorites)}</span></button>
        <button class="pill-btn" id="shareBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>${esc(T().share)}</button>
        <button class="pill-btn" id="reloadBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>${esc(T().refresh)}</button>
      </div>

      <div class="game-head">
        <div>
          <h1>${esc(g.t)}</h1>
          <div class="game-sub">
            <a href="#/cat/${encodeURIComponent(g.c)}">${esc(catName(g.c))}</a>
            ${is3D(g) ? `<span>· 3D</span>` : ""}
            ${g.g ? `<span>· ${esc(g.g.split(",").slice(0, 3).join(", "))}</span>` : ""}
          </div>
        </div>
      </div>

      ${g.d ? `<div class="panel"><h3>${esc(T().aboutGame)}</h3><p>${esc(g.d)}</p></div>` : ""}
      ${steps.length > 1 ? `<div class="panel"><h3>${esc(T().howTo)}</h3>
        <div class="howto">${steps.slice(0, 8).map(s => `<span>${esc(s.trim())}</span>`).join("")}</div></div>` : ""}

      ${railHTML(T().related, related, "#/cat/" + encodeURIComponent(g.c))}
    </div>`;
  }

  /* ---------- router ---------- */
  function route() {
    if (!READY) return;
    const h = location.hash.replace(/^#/, "") || "/";
    const parts = h.split("/").filter(Boolean);
    let html = "", title = "PIXORA";

    if (parts[0] === "game" && parts[1]) {
      const g = BY_ID.get(decodeURIComponent(parts[1]));
      if (g) {
        html = viewGame(g); title = g.t + " — PIXORA";
        trackPlay(g.i);
      } else { html = `<div class="empty"><div class="em">🎮</div>${esc(T().noResults)}</div>`; }
    } else if (parts[0] === "cat" && parts[1]) {
      const c = decodeURIComponent(parts[1]);
      html = viewCategory(c); title = catName(c) + " — PIXORA";
    } else if (parts[0] === "favorites") {
      const list = favs().map(id => BY_ID.get(id)).filter(Boolean);
      html = viewList(T().favorites, list, T().noFavs);
    } else if (parts[0] === "recent") {
      const list = readJSON(KEY.recent, []).map(id => BY_ID.get(id)).filter(Boolean);
      html = viewList(T().recent, list, T().noRecent);
    } else if (parts[0] === "cats") {
      html = viewCats();
    } else if (parts[0] === "search") {
      const q = decodeURIComponent(parts[1] || "");
      html = viewSearch(q); title = q + " — PIXORA";
    } else {
      html = viewHome();
    }

    app.innerHTML = html;
    document.title = title;
    window.scrollTo(0, 0);
    bindView();
    markTabs(parts[0] || "home");
  }

  function markTabs(active) {
    document.querySelectorAll("#tabbar a").forEach(a => {
      a.classList.toggle("on", a.dataset.tab === (active === "cat" || active === "search" ? "cats" : active));
    });
  }

  /* ---------- per-view bindings ---------- */
  let gridAll = [], gridShown = 0;
  function bindView() {
    // load more
    const btn = $("#moreBtn");
    if (btn) {
      const grid = $("#grid");
      gridAll = Array.from(grid.children);
      gridShown = gridAll.length;
      // need full list: rebuild from current route
      btn.onclick = () => { loadMore(); };
      if (!window._io) {
        window._io = new IntersectionObserver((ents) => {
          if (ents.some(e => e.isIntersecting)) loadMore();
        }, { rootMargin: "600px" });
      }
      window._io.disconnect();
      window._io.observe(btn);
    }
    // game page
    const frame = $("#gameFrame");
    if (frame) {
      const shell = $("#playerShell"), load = $("#playerLoad");
      frame.addEventListener("load", () => { shell.classList.add("ready"); });
      setTimeout(() => shell.classList.add("ready"), 6000);
      $("#fsBtn").onclick = () => {
        const el = shell;
        if (document.fullscreenElement) document.exitFullscreen();
        else if (el.requestFullscreen) el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      };
      $("#favBtn").onclick = (e) => {
        const on = toggleFav(frame.dataset.id || (location.hash.split("/")[2] || ""));
        e.currentTarget.classList.toggle("on", on);
      };
      $("#shareBtn").onclick = async () => {
        const url = location.href;
        try {
          if (navigator.share) await navigator.share({ title: document.title, url });
          else { await navigator.clipboard.writeText(url); toast(T().copied); }
        } catch (e) { }
      };
      $("#reloadBtn").onclick = () => { const s = frame.src; frame.src = "about:blank"; setTimeout(() => frame.src = s, 60); };
    }
  }

  function loadMore() {
    const grid = $("#grid");
    if (!grid) return;
    const h = location.hash.replace(/^#/, "") || "/";
    const parts = h.split("/").filter(Boolean);
    let list = GAMES;
    if (parts[0] === "cat" && parts[1]) list = catGames(decodeURIComponent(parts[1]));
    else if (parts[0] === "search") {
      const term = decodeURIComponent(parts[1] || "").toLowerCase();
      list = GAMES.filter(g => g.t.toLowerCase().includes(term));
    }
    const have = grid.children.length;
    if (have >= list.length) { const b = $("#moreBtn"); if (b) b.textContent = "—"; return; }
    const frag = document.createElement("div");
    frag.innerHTML = list.slice(have, have + 72).map(cardHTML).join("");
    Array.from(frag.children).forEach(c => grid.appendChild(c));
    if (grid.children.length >= list.length) {
      const b = $("#moreBtn"); if (b) { b.style.opacity = .45; b.textContent = "—"; }
    }
  }

  /* ---------- chrome ---------- */
  function applyLang() {
    const t = T();
    document.documentElement.lang = t.lang;
    document.documentElement.dir = t.dir;
    const q = $("#q"); if (q) q.placeholder = t.search;
    const ln = $("#langNow"); if (ln) ln.textContent = LANG === "ar" ? "EN" : "AR";
    const fn = $("#footNote"); if (fn) fn.textContent = t.footNote;
    document.querySelectorAll("[data-t]").forEach(el => {
      const k = el.dataset.t; if (t[k] && el.tagName !== "INPUT") el.textContent = t[k];
    });
  }

  function boot() {
    const m = (location.search || "").match(/[?&]lang=(ar|en)/);
    if (m) { LANG = m[1]; localStorage.setItem(KEY.lang, LANG); }
    applyLang();
    $("#langBtn").onclick = () => {
      LANG = LANG === "ar" ? "en" : "ar";
      localStorage.setItem(KEY.lang, LANG);
      applyLang(); route();
    };
    let tmr;
    const q = $("#q");
    q.addEventListener("input", () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => {
        const v = q.value.trim();
        location.hash = v ? "#/search/" + encodeURIComponent(v) : "#/";
      }, 320);
    });
    q.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const v = q.value.trim();
        if (v) location.hash = "#/search/" + encodeURIComponent(v);
        q.blur();
      }
    });
    window.addEventListener("hashchange", () => { if (location.hash.indexOf("#/search/") !== 0) { } route(); });

    app.innerHTML = `<div class="grid">${Array(12).fill('<div class="skel" style="aspect-ratio:4/3.9"></div>').join("")}</div>`;
    loadData().then((meta) => { route(); }).catch(err => {
      app.innerHTML = `<div class="empty"><div class="em">⚠️</div>تعذّر تحميل كتالوج الألعاب.<br><small>${esc(err.message || "")}</small></div>`;
    });
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
