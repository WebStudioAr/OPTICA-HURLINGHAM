/* ============================================================
   HURLINGHAM VISION — catalogo.js
   Catálogo: data, render, filtros, buscador, paginación
   ============================================================ */
(function initCatalogo() {
  const grid = document.querySelector("[data-grid]");
  if (!grid) return;

  const PER_PAGE = 12;

  const IMG = {
    vulk: "assets/Lentes de sol Vulk Suoket.png",
    wanama: "assets/Anteojos de sol Wanama.png",
    prossima: "assets/Anteojo de Sol Prossima Polarizado.png",
    titanio: "assets/Titanio redondo minimalista.png",
    acetato: "assets/Montura ligera de acetato.png",
    rayban: "assets/Ray Ban Chris Rb.png",
  };

  // Modelos base — cada uno genera 4 variantes (color + precio)
  const BASES = [
    { base: "Vulk Suoket", img: IMG.vulk, catKey: "sol", catLabel: "Sol",
      material: "Acetato", shape: "Oversize", colors: ["Rosa", "Transparente"],
      desc: "Máscara de sol oversize con cristal envolvente en degradé. Protección total y una estética audaz para quienes buscan presencia y carácter.",
      chips: "Polarizado|UV400 Protección|Acetato translúcido",
      details: "Tipo de lente::Shield envolvente|Material::Acetato premium|Peso::Ligero · 27 g" },
    { base: "Wanama", img: IMG.wanama, catKey: "sol", catLabel: "Sol",
      material: "Acetato", shape: "Cuadrada", colors: ["Carey", "Transparente"],
      desc: "Diseño geométrico en acetato cristal. Una pieza de autor que aporta volumen y personalidad sin perder elegancia.",
      chips: "UV400|Degradé|Acetato cristal",
      details: "Tipo de lente::Hexagonal|Material::Acetato italiano|Calibre::53-20" },
    { base: "Prossima", img: IMG.prossima, catKey: "polarizados", catLabel: "Polarizados",
      material: "Metal", shape: "Aviador", colors: ["Negro", "Azul"],
      desc: "Clásico atemporal con cristal polarizado de alto contraste. Elimina reflejos y encandilamiento para una visión nítida al volante o al aire libre.",
      chips: "Polarizado|Anti-reflejo|Categoría 3",
      details: "Tipo de lente::Aviador|Material::Metal liviano|Uso::Manejo y deporte" },
    { base: "Titanio Minimal", img: IMG.titanio, catKey: "receta", catLabel: "Receta",
      material: "Titanio", shape: "Redonda", colors: ["Negro", "Azul"],
      desc: "Montura de titanio puro, ultraliviana e hipoalergénica. Su silueta redonda y minimalista combina con cualquier rostro.",
      chips: "Titanio puro|Anti-reflejo|Apto progresivos",
      details: "Material::Titanio quirúrgico|Peso::Ligero · 9 g|Calibre::47-21 fino" },
    { base: "Acetato Light", img: IMG.acetato, catKey: "pantalla", catLabel: "Filtro de pantalla",
      material: "Acetato", shape: "Cuadrada", colors: ["Negro", "Transparente"],
      desc: "Montura de acetato liviano con cristales filtro de luz azul, pensada para largas horas frente a la pantalla con máximo confort.",
      chips: "Filtro luz azul|Anti-fatiga|Acetato liviano",
      details: "Cristal::Blue light|Material::Acetato liviano|Calibre::52-18" },
    { base: "Chris RB", img: IMG.rayban, catKey: "monturas", catLabel: "Monturas livianas",
      material: "Metal / Pasta", shape: "Cuadrada", colors: ["Azul", "Negro"],
      desc: "Montura liviana con doble puente y varillas metálicas finas. Acabado pulido de alta gama para uso diario prolongado.",
      chips: "Doble puente|Acero flexible|Liviana",
      details: "Material::Metal + acetato|Estilo::Doble puente|Calibre::50-21" },
  ];

  const VARIANTS = ["Classic", "Gradient", "Matte", "Edition"];
  const PRICES = [128000, 176000, 264000, 338000];   // cubre los 3 rangos

  const products = [];
  let id = 0;
  BASES.forEach((b) => {
    VARIANTS.forEach((vn, v) => {
      products.push({
        id: id++,
        name: `${b.base} ${vn}`,
        catKey: b.catKey, catLabel: b.catLabel,
        material: b.material, shape: b.shape,
        color: b.colors[v % b.colors.length],
        price: PRICES[v],
        img: b.img, desc: b.desc, chips: b.chips, details: b.details,
      });
    });
  });

  const fmt = (n) => "$" + n.toLocaleString("es-AR");
  const stripAccents = (s) => {
    const from = "áàäâãéèëêíìïîóòöôõúùüûñ";
    const to = "aaaaaeeeeiiiiooooouuuun";
    return s.replace(/[a-zñáàäâãéèëêíìïîóòöôõúùüû]/g, (c) => {
      const i = from.indexOf(c); return i === -1 ? c : to[i];
    });
  };
  const norm = (s) => stripAccents((s || "").toLowerCase());

  // ---- Estado ----
  const state = { search: "", page: 1, filters: { cat: [], material: [], shape: [], color: [], price: [] } };

  const priceMatch = (p, tier) => {
    if (tier === "t1") return p <= 150000;
    if (tier === "t2") return p > 150000 && p <= 300000;
    if (tier === "t3") return p > 300000;
    return true;
  };

  const filtered = () => {
    const q = norm(state.search);
    const f = state.filters;
    return products.filter((p) => {
      if (f.cat.length && !f.cat.includes(p.catKey)) return false;
      if (f.material.length && !f.material.includes(p.material)) return false;
      if (f.shape.length && !f.shape.includes(p.shape)) return false;
      if (f.color.length && !f.color.includes(p.color)) return false;
      if (f.price.length && !f.price.some((t) => priceMatch(p.price, t))) return false;
      if (q) {
        const hay = norm(p.name + " " + p.catLabel + " " + p.material + " " + p.shape + " " + p.color);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  const cardHTML = (p) => `
    <article class="cat-card" tabindex="0" role="button" aria-haspopup="dialog" data-lens-card
      data-name="${p.name}" data-cat="${p.catLabel}" data-img="${p.img}"
      data-price="${fmt(p.price)}" data-desc="${p.desc}"
      data-chips="${p.chips}" data-details="${p.details}">
      <div class="cat-photo"><img src="${p.img}" alt="${p.name}" loading="lazy" /></div>
      <div class="cat-body">
        <span class="cat-cat">${p.catLabel}</span>
        <h3 class="cat-name">${p.name}</h3>
        <div class="cat-foot">
          <span class="cat-price">${fmt(p.price)}</span>
          <button type="button" class="cat-cta">Ver detalle ${arrow}</button>
        </div>
      </div>
    </article>`;

  const countEl = document.querySelector("[data-count]");
  const pagEl = document.querySelector("[data-pagination]");

  const render = () => {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * PER_PAGE;
    const pageItems = list.slice(start, start + PER_PAGE);

    grid.innerHTML = pageItems.length
      ? pageItems.map(cardHTML).join("")
      : `<p class="cat-empty">No encontramos modelos con esos filtros. Probá quitando alguno.</p>`;

    if (countEl) countEl.innerHTML = `<b>${list.length}</b> ${list.length === 1 ? "modelo" : "modelos"}`;

    renderPagination(pages);
  };

  const renderPagination = (pages) => {
    if (!pagEl) return;
    if (pages <= 1) { pagEl.innerHTML = ""; return; }
    let html = `<button class="cat-pg" data-pg="prev" ${state.page === 1 ? "disabled" : ""} aria-label="Anterior">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>`;
    for (let i = 1; i <= pages; i++) {
      html += `<button class="cat-pg ${i === state.page ? "is-active" : ""}" data-pg="${i}">${i}</button>`;
    }
    html += `<button class="cat-pg" data-pg="next" ${state.page === pages ? "disabled" : ""} aria-label="Siguiente">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`;
    pagEl.innerHTML = html;
  };

  // ---- Eventos ----
  pagEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-pg");
    if (!btn || btn.disabled) return;
    const v = btn.dataset.pg;
    const pages = Math.max(1, Math.ceil(filtered().length / PER_PAGE));
    if (v === "prev") state.page = Math.max(1, state.page - 1);
    else if (v === "next") state.page = Math.min(pages, state.page + 1);
    else state.page = parseInt(v);
    render();
    document.querySelector(".cat-wrap")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Filtros (checkboxes en el HTML)
  document.querySelectorAll(".cat-opt input").forEach((inp) => {
    inp.addEventListener("change", () => {
      const group = inp.dataset.group;
      const val = inp.value;
      const arr = state.filters[group];
      if (inp.checked) { if (!arr.includes(val)) arr.push(val); }
      else { state.filters[group] = arr.filter((x) => x !== val); }
      state.page = 1;
      render();
    });
  });

  // Limpiar filtros
  document.querySelector("[data-clear]")?.addEventListener("click", () => {
    Object.keys(state.filters).forEach((k) => (state.filters[k] = []));
    document.querySelectorAll(".cat-opt input").forEach((i) => (i.checked = false));
    state.search = "";
    const si = document.querySelector("[data-search]");
    if (si) si.value = "";
    state.page = 1;
    render();
  });

  // Buscador
  const searchInput = document.querySelector("[data-search]");
  searchInput?.addEventListener("input", () => {
    state.search = searchInput.value;
    state.page = 1;
    render();
  });
  document.querySelector("[data-search-btn]")?.addEventListener("click", () => render());

  // Toggle de filtros en mobile
  const toggle = document.querySelector("[data-filters-toggle]");
  const panel = document.getElementById("catFilters");
  toggle?.addEventListener("click", () => {
    const open = panel.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  // Preselección por ?categoria=
  const param = new URLSearchParams(location.search).get("categoria");
  const map = { sol: "sol", receta: "receta", polarizados: "polarizados", pantalla: "pantalla", monturas: "monturas" };
  if (param && map[param]) {
    state.filters.cat.push(map[param]);
    const cb = document.querySelector(`.cat-opt input[data-group="cat"][value="${map[param]}"]`);
    if (cb) cb.checked = true;
  }

  render();
})();
