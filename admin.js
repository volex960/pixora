/* ================= PIXORA admin ================= */
(function () {
  "use strict";
  const KEY = { admin: "pixora.admin.v1", stats: "pixora.stats.v1", fav: "pixora.fav", auth: "pixora.auth" };
  const PASS = "pixora2026";
  const $ = (s, r) => (r || document).querySelector(s);
  const root = $("#root");
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const CATS_AR = {
    Puzzle: "ألغاز", Hypercasual: "سريعة", Arcade: "أركيد", Racing: "سباق", Adventure: "مغامرات",
    Shooting: "تصويب", Sports: "رياضة", Girls: "بنات", Clicker: "كليكر", Action: "أكشن", "3D": "ثلاثي الأبعاد",
    Multiplayer: "أونلاين", Stickman: "ستيكمان", Boys: "أولاد", Cooking: "طبخ", Soccer: "كورة",
    ".IO": "دوت آيو", "2 Player": "لاعبين", AI: "ذكاء اصطناعي"
  };
  const catName = (c) => CATS_AR[c] || c;

  let BASE = [];         // raw catalogue from feed snapshot
  let PUB = null;        // published overrides file
  let MERGED = [];
  let tab = (location.hash || "").replace("#","") || "overview";
  let page = 0, filterQ = "", filterMode = "all";

  function read(key, fb) { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fb : v; } catch (e) { return fb; } }
  function write(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { } }
  function state() {
    return read(KEY.admin, { hidden: [], featured: [], edits: {}, custom: [], catHidden: [], catNames: {} });
  }
  function save(st) { write(KEY.admin, st); rebuild(); }
  function toast(m) {
    const el = $("#toast"); el.textContent = m; el.classList.add("show");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 1900);
  }
  function fmt(n) { return Number(n || 0).toLocaleString("ar-EG"); }
  function thumb(g) { return g.h || ""; }

  function rebuild() {
    const st = state();
    const hidden = new Set([...(st.hidden || []), ...((PUB && PUB.hidden) || [])]);
    const edits = Object.assign({}, (PUB && PUB.edits) || {}, st.edits || {});
    const feat = new Set([...((PUB && PUB.featured) || []), ...(st.featured || [])]);
    const catHidden = new Set([...(st.catHidden || []), ...((PUB && PUB.catHidden) || [])]);
    const custom = [].concat((PUB && PUB.custom) || [], st.custom || []);
    const out = [];
    for (const g of BASE) {
      if (hidden.has(g.i)) continue;
      const e = edits[g.i];
      const m = e ? Object.assign({}, g, e) : Object.assign({}, g);
      if (feat.has(g.i)) m.f = true;
      out.push(m);
    }
    for (const c of custom) { if (!hidden.has(c.i)) out.push(Object.assign({ f: false }, c)); }
    MERGED = out.filter(g => !catHidden.has(g.c));
  }

  /* ---------------- gate ---------------- */
  function gate() {
    root.innerHTML = `<div class="gate">
      <svg viewBox="0 0 512 512" width="56" height="56" style="margin:auto"><rect x="16" y="16" width="480" height="480" rx="132" fill="none" stroke="#7c5cff" stroke-width="26"/><path d="M314 150 L314 362 L202 256 Z" fill="#22d3ee"/></svg>
      <h1>لوحة تحكم PIXORA</h1>
      <p>ادخل كلمة المرور للوصول لإدارة الألعاب والأقسام</p>
      <input class="inp" id="pass" type="password" placeholder="••••••••" autocomplete="current-password">
      <button class="btn-sm" id="go" style="width:100%;height:44px;justify-content:center;margin-top:12px;background:var(--grad);color:#07080d;border:0;font-size:14px">دخول</button>
      <div class="hint">كلمة المرور الافتراضية: pixora2026</div>
    </div>`;
    const go = () => {
      if ($("#pass").value.trim() === PASS) { sessionStorage.setItem(KEY.auth, "1"); shell(); }
      else toast("كلمة المرور غلط");
    };
    $("#go").onclick = go;
    $("#pass").onkeydown = (e) => { if (e.key === "Enter") go(); };
  }

  /* ---------------- shell ---------------- */
  function shell() {
    $("#logoutBtn").style.display = "";
    $("#logoutBtn").onclick = () => { sessionStorage.removeItem(KEY.auth); location.reload(); };
    render();
  }

  const TABS = [
    ["overview", "نظرة عامة"], ["games", "الألعاب"], ["cats", "الأقسام"], ["data", "البيانات"]
  ];

  function render() {
    root.innerHTML = `
      <div class="tabs">${TABS.map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <div id="pane"></div>`;
    root.querySelectorAll(".tabs button").forEach(b => b.onclick = () => { tab = b.dataset.tab; history.replaceState(null,"","#"+tab); render(); });
    if (tab === "overview") paneOverview();
    else if (tab === "games") paneGames();
    else if (tab === "cats") paneCats();
    else paneData();
  }

  /* ---------------- overview ---------------- */
  function paneOverview() {
    const s = read(KEY.stats, { plays: {}, total: 0 });
    const fav = read(KEY.fav, []);
    const st = state();
    const byId = new Map(MERGED.map(g => [g.i, g]));
    const cats = new Set(MERGED.map(g => g.c));
    const top = Object.keys(s.plays || {}).map(id => [id, s.plays[id]])
      .sort((a, b) => b[1] - a[1]).slice(0, 8);
    const custom = st.custom || [];

    $("#pane").innerHTML = `
      <div class="kpis">
        <div class="kpi"><b>${fmt(MERGED.length)}</b><span>لعبة ظاهرة على الموقع</span></div>
        <div class="kpi"><b>${fmt(cats.size)}</b><span>قسم</span></div>
        <div class="kpi"><b>${fmt((st.hidden || []).length)}</b><span>لعبة مخفية</span></div>
        <div class="kpi"><b>${fmt([...new Set([...(st.featured || []), ...((PUB && PUB.featured) || [])])].length)}</b><span>لعبة مميزة</span></div>
        <div class="kpi"><b>${fmt(custom.length)}</b><span>لعبة مضافة يدويًا</span></div>
        <div class="kpi"><b>${fmt(s.total || 0)}</b><span>مرات لعب (على المتصفح ده)</span></div>
        <div class="kpi"><b>${fmt(fav.length)}</b><span>في المفضلة</span></div>
      </div>

      <div class="card-box">
        <h3>الأكثر لعبًا عندك</h3>
        ${top.length ? `<table><thead><tr><th>#</th><th>اللعبة</th><th>القسم</th><th>مرات اللعب</th></tr></thead><tbody>
          ${top.map(([id, n], i) => {
            const g = byId.get(id);
            return `<tr><td>${i + 1}</td><td>${esc(g ? g.t : id)}</td><td>${esc(g ? catName(g.c) : "-")}</td><td>${fmt(n)}</td></tr>`;
          }).join("")}
        </tbody></table>` : `<div class="empty-row">لسه مفيش لعب مسجّل على المتصفح ده.</div>`}
        <div class="notice">الأرقام دي بتتحسب من متصفحك إنت (مفيش سيرفر مجاني بيرصد لعب كل الزوار). عشان إحصائيات لكل الزوار محتاجين باك اند مدفوع أو Supabase مجاني بحساب.</div>
      </div>`;
  }

  /* ---------------- games ---------------- */
  function filtered() {
    let list = MERGED;
    const q = filterQ.trim().toLowerCase();
    if (q) list = list.filter(g => (g.t || "").toLowerCase().includes(q) || (g.c || "").toLowerCase().includes(q) || g.i === q);
    if (filterMode === "featured") list = list.filter(g => g.f);
    if (filterMode === "hidden") list = (state().hidden || []).map(id => BASE.find(b => b.i === id)).filter(Boolean);
    if (filterMode === "custom") list = state().custom || [];
    return list;
  }

  function paneGames() {
    const list = filtered();
    const PER = 50;
    const pages = Math.max(1, Math.ceil(list.length / PER));
    if (page >= pages) page = pages - 1;
    const slice = list.slice(page * PER, page * PER + PER);
    const st = state();

    $("#pane").innerHTML = `
      <div class="toolbar">
        <input class="inp" id="fq" placeholder="ابحث باسم اللعبة أو القسم…" value="${esc(filterQ)}" style="flex:1 1 220px">
        <select class="inp" id="fmode">
          <option value="all" ${filterMode === "all" ? "selected" : ""}>كل الألعاب</option>
          <option value="featured" ${filterMode === "featured" ? "selected" : ""}>المميزة</option>
          <option value="hidden" ${filterMode === "hidden" ? "selected" : ""}>المخفية</option>
          <option value="custom" ${filterMode === "custom" ? "selected" : ""}>المضافة يدويًا</option>
        </select>
        <button class="btn-sm ok" id="addBtn">+ إضافة لعبة</button>
      </div>
      <div class="card-box" style="padding:8px 10px">
        <table><thead><tr><th>#</th><th>اللعبة</th><th>القسم</th><th>الحالة</th><th>إجراءات</th></tr></thead>
        <tbody>${slice.map(g => {
          const isHidden = (st.hidden || []).includes(g.i);
          const isCustom = (st.custom || []).some(c => c.i === g.i);
          return `<tr class="${isHidden ? "hidden-row" : ""}">
            <td style="width:70px"><img src="${esc(thumb(g))}" alt="" loading="lazy" onerror="this.style.opacity=.15"></td>
            <td><div style="font-weight:700">${esc(g.t)}</div><div style="color:var(--muted);font-size:11px">#${esc(g.i)}</div></td>
            <td>${esc(catName(g.c))}</td>
            <td>${isHidden ? "مخفية" : (g.f ? "مميزة" : "ظاهرة")}</td>
            <td><div class="row-actions">
              <button class="btn-sm" data-edit="${esc(g.i)}">تعديل</button>
              <button class="btn-sm ${g.f ? "on" : ""}" data-feat="${esc(g.i)}">${g.f ? "★ مميزة" : "☆ تمييز"}</button>
              <button class="btn-sm ${isHidden ? "ok" : "danger"}" data-hide="${esc(g.i)}">${isHidden ? "إظهار" : "إخفاء"}</button>
              ${isCustom ? `<button class="btn-sm danger" data-del="${esc(g.i)}">حذف</button>` : ""}
            </div></td></tr>`;
        }).join("") || `<tr><td colspan="5" class="empty-row">مفيش نتائج</td></tr>`}</tbody></table>
      </div>
      <div class="toolbar" style="justify-content:space-between;margin-top:12px">
        <span style="color:var(--muted);font-size:12.5px">${fmt(list.length)} لعبة · صفحة ${page + 1} من ${pages}</span>
        <span style="display:flex;gap:6px">
          <button class="btn-sm" id="prev" ${page === 0 ? "disabled" : ""}>السابق</button>
          <button class="btn-sm" id="next" ${page >= pages - 1 ? "disabled" : ""}>التالي</button>
        </span>
      </div>`;

    $("#fq").oninput = (e) => { filterQ = e.target.value; page = 0; paneGames(); $("#fq").focus(); };
    $("#fmode").onchange = (e) => { filterMode = e.target.value; page = 0; paneGames(); };
    $("#prev").onclick = () => { page--; paneGames(); };
    $("#next").onclick = () => { page++; paneGames(); };
    $("#addBtn").onclick = () => editModal(null);

    root.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => editModal(b.dataset.edit));
    root.querySelectorAll("[data-hide]").forEach(b => b.onclick = () => {
      const s = state(); const id = b.dataset.hide;
      s.hidden = (s.hidden || []).includes(id) ? s.hidden.filter(x => x !== id) : [id].concat(s.hidden || []);
      save(s); paneGames(); toast("اتحفظ");
    });
    root.querySelectorAll("[data-feat]").forEach(b => b.onclick = () => {
      const s = state(); const id = b.dataset.feat;
      s.featured = (s.featured || []).includes(id) ? s.featured.filter(x => x !== id) : [id].concat(s.featured || []);
      save(s); paneGames(); toast("اتحفظ");
    });
    root.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      const s = state(); s.custom = (s.custom || []).filter(c => c.i !== b.dataset.del);
      save(s); paneGames(); toast("اتحذفت");
    });
  }

  function editModal(id) {
    const st = state();
    let g = null, isNew = !id;
    if (id) g = MERGED.find(x => x.i === id) || BASE.find(x => x.i === id);
    if (!g) g = { i: "c" + Date.now().toString(36), t: "", c: "Arcade", u: "", h: "", d: "" };
    const cats = [...new Set(MERGED.map(x => x.c))];
    $("#modalIn").innerHTML = `
      <h3>${isNew ? "إضافة لعبة جديدة" : "تعديل لعبة"}</h3>
      <div class="field"><label>اسم اللعبة</label><input class="inp" id="m_t" value="${esc(g.t)}"></div>
      <div class="field"><label>القسم</label>
        <input class="inp" id="m_c" value="${esc(g.c)}" list="catlist">
        <datalist id="catlist">${cats.map(c => `<option value="${esc(c)}">`).join("")}</datalist>
      </div>
      <div class="field"><label>لينك اللعبة (iframe / embed URL)</label><input class="inp" id="m_u" value="${esc(g.u || "")}" placeholder="https://..."></div>
      <div class="field"><label>لينك الصورة</label><input class="inp" id="m_h" value="${esc(g.h || "")}" placeholder="https://..."></div>
      <div class="field"><label>الوصف</label><textarea class="inp" id="m_d">${esc(g.d || "")}</textarea></div>
      <div class="modal-actions">
        <button class="btn-sm" id="m_cancel">إلغاء</button>
        <button class="btn-sm ok" id="m_save">حفظ</button>
      </div>`;
    $("#modal").classList.add("show");
    $("#m_cancel").onclick = () => $("#modal").classList.remove("show");
    $("#m_save").onclick = () => {
      const t = $("#m_t").value.trim(), c = $("#m_c").value.trim() || "Arcade";
      const u = $("#m_u").value.trim(), h = $("#m_h").value.trim(), d = $("#m_d").value.trim();
      if (!t) return toast("اكتب اسم اللعبة");
      if (isNew) {
        if (!u) return toast("لازم لينك اللعبة");
        const s = state(); s.custom = [{
          i: g.i, t, c, u, h: h || "https://img.gamemonetize.com/" + g.i + "/512x384.jpg", d
        }].concat(s.custom || []);
        save(s);
      } else {
        const s = state();
        s.edits = s.edits || {};
        s.edits[g.i] = Object.assign({}, s.edits[g.i], { t, c, d, u, h });
        save(s);
      }
      $("#modal").classList.remove("show");
      paneGames(); toast("اتحفظ");
    };
  }

  /* ---------------- categories ---------------- */
  function paneCats() {
    const st = state();
    const counts = {};
    BASE.forEach(g => counts[g.c] = (counts[g.c] || 0) + 1);
    const order = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    $("#pane").innerHTML = `
      <div class="card-box">
        <h3>الأقسام (${order.length})</h3>
        <table><thead><tr><th>القسم</th><th>عدد الألعاب</th><th>اسم مخصص</th><th>الحالة</th></tr></thead><tbody>
        ${order.map(c => {
          const hid = (st.catHidden || []).includes(c);
          return `<tr class="${hid ? "hidden-row" : ""}">
            <td><b>${esc(catName(c))}</b><div style="color:var(--muted);font-size:11px">${esc(c)}</div></td>
            <td>${fmt(counts[c])}</td>
            <td><input class="inp" style="height:34px;width:150px" data-rename="${esc(c)}" value="${esc((st.catNames || {})[c] || "")}" placeholder="${esc(catName(c))}"></td>
            <td><button class="btn-sm ${hid ? "ok" : "danger"}" data-cathide="${esc(c)}">${hid ? "إظهار" : "إخفاء"}</button></td>
          </tr>`;
        }).join("")}
        </tbody></table>
        <div class="notice">اسم القسم المخصص بيظهر في اللوحة بس؛ الموقع بيستخدم الترجمة الجاهزة. الإخفاء بيشيل القسم وألعابه من الموقع كله.</div>
      </div>`;
    root.querySelectorAll("[data-cathide]").forEach(b => b.onclick = () => {
      const s = state(); const c = b.dataset.cathide;
      s.catHidden = (s.catHidden || []).includes(c) ? s.catHidden.filter(x => x !== c) : [c].concat(s.catHidden || []);
      save(s); paneCats(); toast("اتحفظ");
    });
    root.querySelectorAll("[data-rename]").forEach(inp => inp.onchange = () => {
      const s = state(); s.catNames = s.catNames || {};
      if (inp.value.trim()) s.catNames[inp.dataset.rename] = inp.value.trim();
      else delete s.catNames[inp.dataset.rename];
      save(s); toast("اتحفظ");
    });
  }

  /* ---------------- data ---------------- */
  function paneData() {
    const st = state();
    const n = JSON.stringify(st).length;
    $("#pane").innerHTML = `
      <div class="card-box">
        <h3>نشر التعديلات</h3>
        <p style="color:#c3cadb;font-size:13.5px;line-height:1.8;margin:0 0 12px">
          التعديلات بتتحفظ في المتصفح ده فورًا. عشان تظهر لكل الزوار على الموقع، نزّل ملف
          <code style="color:#9fe9ff">overrides.json</code> وحطه مكانه في مجلد <code style="color:#9fe9ff">data/</code>
          على الاستضافة (أو ابعته لأي حد بيصون الموقع).
        </p>
        <div class="toolbar">
          <button class="btn-sm ok" id="export">تنزيل overrides.json</button>
          <label class="btn-sm" style="cursor:pointer">استيراد ملف<input type="file" id="import" accept="application/json" style="display:none"></label>
          <button class="btn-sm danger" id="reset">مسح كل التعديلات</button>
        </div>
        <div class="notice">حجم التعديلات الحالي: ${fmt(n)} بايت · مخفي ${fmt((st.hidden || []).length)} · مميز ${fmt((st.featured || []).length)} · مضاف ${fmt((st.custom || []).length)}</div>
      </div>
      <div class="card-box">
        <h3>مصدر الكتالوج</h3>
        <p style="color:#c3cadb;font-size:13.5px;line-height:1.8;margin:0">
          الألعاب في <code style="color:#9fe9ff">data/games.json</code> ومصدرها GameMonetize (شبكة توزيع ألعاب HTML5 بتسمح بتضمين الألعاب على المواقع).
          عدد الألعاب في الملف: <b>${fmt(BASE.length)}</b>. التحديث بيتم بسكربت على الجهاز، مش من المتصفح.
        </p>
      </div>
      <div class="card-box">
        <h3>كلمة المرور</h3>
        <p style="color:#c3cadb;font-size:13.5px;line-height:1.8;margin:0">
          كلمة المرور الحالية: <code style="color:#9fe9ff">pixora2026</code>. اللوحة شغالة على المتصفح من غير سيرفر،
          فالحماية بالكلمة دي شكلية — متحطش فيها بيانات حساسة.
        </p>
      </div>`;
    $("#export").onclick = () => {
      const payload = { version: 1, savedAt: new Date().toISOString(), overrides: state() };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "overrides.json"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      toast("اتنزّل");
    };
    $("#import").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const j = JSON.parse(rd.result);
          const ov = j.overrides || j;
          write(KEY.admin, Object.assign({ hidden: [], featured: [], edits: {}, custom: [], catHidden: [], catNames: {} }, ov));
          rebuild(); paneData(); toast("اتستورد");
        } catch (err) { toast("ملف غير صالح"); }
      };
      rd.readAsText(f);
    };
    $("#reset").onclick = () => {
      if (!confirm("مسح كل التعديلات المحلية؟")) return;
      localStorage.removeItem(KEY.admin); rebuild(); paneData(); toast("اتمسحت");
    };
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    try {
      const [c1, c2, c3, c4, pub] = await Promise.all([
        fetch("games-1.json").then(r => r.json()),
        fetch("games-2.json").then(r => r.json()).catch(() => ({ games: [] })),
        fetch("games-3.json").then(r => r.json()).catch(() => ({ games: [] })),
        fetch("games-4.json").then(r => r.json()).catch(() => ({ games: [] })),
        fetch("overrides.json").then(r => r.json()).catch(() => null)
      ]);
      const feat = new Set(c1.featured || []);
      BASE = [].concat(c1.games || [], c2.games || [], c3.games || [], c4.games || []).map(g => {
        const slug = g[0];
        return {
          i: slug, t: g[1], c: g[2], g: g[3] || "",
          u: "https://html5.gamemonetize.co/" + slug + "/",
          h: "https://img.gamemonetize.com/" + slug + "/512x384.jpg",
          d: g[4] || "", f: feat.has(slug)
        };
      });
      PUB = pub && pub.overrides ? pub.overrides : pub;
    } catch (e) {
      BASE = [];
    }
    rebuild();
    if (sessionStorage.getItem(KEY.auth) === "1") shell(); else gate();
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
