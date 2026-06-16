/* ============================================================
   HURLINGHAM VISION — script.js (vanilla JS)
   ============================================================ */

/* ------------------------------------------------------------
   WhatsApp
   El brief NO incluye un número de WhatsApp/teléfono real.
   Completá WHATSAPP_NUMBER con el número en formato internacional
   sin "+" ni espacios (ej: "5491122334455") y todos los botones
   de WhatsApp quedarán activos automáticamente.
   Mientras esté vacío, los botones no rompen la página (no hacen nada).
------------------------------------------------------------ */
const WHATSAPP_NUMBER = ""; // <-- COMPLETAR (ej: "5491155667788")

(function initWhatsApp() {
  const links = document.querySelectorAll(".js-wa");
  links.forEach((link) => {
    const msg = link.getAttribute("data-wa-msg") || "Hola! Quiero más información.";
    if (WHATSAPP_NUMBER) {
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
      link.target = "_blank";
      link.rel = "noopener";
    } else {
      // Sin número configurado: evitamos un salto a "#"
      link.addEventListener("click", (e) => {
        e.preventDefault();
        console.warn("Configurá WHATSAPP_NUMBER en script.js para activar este botón.");
      });
    }
  });
})();

/* ------------------------------------------------------------
   Header: aparece al scrollear hacia arriba (show_on_scroll_up)
------------------------------------------------------------ */
(function initHeader() {
  const header = document.getElementById("siteHeader");
  let lastY = window.scrollY;

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (y < 120) {
      header.classList.remove("hide");          // arriba del todo: visible
    } else if (y > lastY + 6) {
      header.classList.add("hide");             // bajando: se oculta
    } else if (y < lastY - 6) {
      header.classList.remove("hide");          // subiendo: aparece
    }
    lastY = y;
  }, { passive: true });
})();

/* ------------------------------------------------------------
   Menú mobile lateral
------------------------------------------------------------ */
(function initMobileMenu() {
  const burger = document.getElementById("burger");
  const menu = document.getElementById("mobileMenu");
  const overlay = document.getElementById("mobileOverlay");
  const closeBtn = document.getElementById("mobileClose");

  const open = () => {
    menu.classList.add("open");
    overlay.classList.add("open");
    burger.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    menu.classList.remove("open");
    overlay.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  burger.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", close);
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();

/* ------------------------------------------------------------
   Reveal on scroll
------------------------------------------------------------ */
(function initReveal() {
  const targets = document.querySelectorAll(
    ".gallery-head, .g-cell, .xp-head, .xp-row, .location-head, .map-card, .cta-card"
  );
  targets.forEach((el) => el.classList.add("reveal"));

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("in"));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const staggered = el.classList.contains("g-cell") || el.classList.contains("xp-row");
        const delay = staggered
          ? (Array.from(el.parentNode.children).indexOf(el) % 4) * 90
          : 0;
        setTimeout(() => el.classList.add("in"), delay);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  targets.forEach((el) => io.observe(el));
})();

/* ------------------------------------------------------------
   Efecto 3D (tilt) — sigue el cursor sobre la card grande
   El mapa usa 3D por CSS (:hover) porque el iframe captura el puntero.
------------------------------------------------------------ */
(function initTilt() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  // Solo elementos sin iframe (la card grande). El mapa se excluye.
  const tiltEls = document.querySelectorAll("[data-tilt]:not(.map-wrap)");

  tiltEls.forEach((el) => {
    const max = parseFloat(el.getAttribute("data-tilt-max")) || 7;

    el.addEventListener("mousemove", (e) => {
      if (window.innerWidth < 1025) return;            // desktop only
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform =
        `rotateY(${px * max}deg) rotateX(${-py * max}deg) translateZ(0)`;
    });

    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
})();

/* ------------------------------------------------------------
   Expandable screen — detalle del lente al tocar una foto
------------------------------------------------------------ */
(function initLensModal() {
  const modal = document.getElementById("lensModal");
  if (!modal) return;

  const CARD_SEL = ".g-cell, [data-lens-card]";
  // Lista de cards visibles en el momento (soporta catálogo filtrado/paginado)
  const getCards = () => Array.from(document.querySelectorAll(CARD_SEL))
    .filter((el) => el.offsetParent !== null);
  let cells = getCards();
  const imgEl = document.getElementById("lensImg");
  const thumbsEl = document.getElementById("lensThumbs");
  const catEl = document.getElementById("lensCat");
  const titleEl = document.getElementById("lensModalTitle");
  const priceEl = document.getElementById("lensPrice");
  const descEl = document.getElementById("lensDesc");
  const chipsEl = document.getElementById("lensChips");
  const detailsEl = document.getElementById("lensDetails");
  const waEl = document.getElementById("lensWa");

  // Íconos para chips (por posición) y detalles
  const chipIcons = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l7 3v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12l3 5-9 13L3 8l3-5zM3 8h18M9 3l3 5 3-5M12 8v13"/></svg>'
  ];
  const detIcons = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="9" width="8" height="6" rx="3"/><rect x="14" y="9" width="8" height="6" rx="3"/><path d="M10 11h4"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 4C9 4 4 12 4 20M20 4c0 7-5 11-11 12M20 4l-8 8"/></svg>'
  ];
  const closers = modal.querySelectorAll("[data-lens-close]");
  const prevBtn = modal.querySelector("[data-lens-prev]");
  const nextBtn = modal.querySelector("[data-lens-next]");

  // Zoom mobile de la foto
  const zoom = document.getElementById("lensZoom");
  const zoomImg = document.getElementById("lensZoomImg");
  const zoomThumbs = document.getElementById("lensZoomThumbs");
  const zoomStage = document.getElementById("lensZoomStage");

  let lastFocused = null;
  let current = 0;

  // Construye 3 miniaturas (placeholder: misma imagen) que cambian la foto destino
  const buildThumbs = (container, src, name, onPick) => {
    if (!container) return;
    container.innerHTML = "";
    [0, 1, 2].forEach((i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lens-thumb" + (i === 0 ? " is-active" : "");
      b.setAttribute("aria-label", `Vista ${i + 1}${name ? " de " + name : ""}`);
      b.innerHTML = `<img src="${src}" alt="" />`;
      b.addEventListener("click", () => {
        container.querySelectorAll(".lens-thumb").forEach((t) => t.classList.remove("is-active"));
        b.classList.add("is-active");
        onPick(b.querySelector("img").src);
      });
      container.appendChild(b);
    });
  };

  const render = (cell) => {
    const img = cell.querySelector(".g-photo img, .cat-photo img, img");
    const cat = cell.dataset.cat || cell.querySelector(".g-cat")?.textContent.trim() || "";
    const name = cell.dataset.name || cell.querySelector(".g-cap")?.textContent.trim() || "";
    const desc = cell.getAttribute("data-desc") || "";

    const src = cell.dataset.img || (img ? img.src : "");
    imgEl.src = src;
    imgEl.alt = img ? img.alt : name;

    // Miniaturas (placeholder: misma imagen x3). Tocar una cambia la foto principal.
    buildThumbs(thumbsEl, src, name, (s) => {
      imgEl.src = s;
      if (zoomImg) zoomImg.src = s;
    });

    catEl.textContent = cat;
    catEl.style.display = cat ? "" : "none";
    titleEl.textContent = name;
    const price = cell.getAttribute("data-price") || "";
    priceEl.textContent = price;
    priceEl.style.display = price ? "" : "none";
    descEl.textContent = desc;

    const chips = (cell.getAttribute("data-chips") || "")
      .split("|").map((s) => s.trim()).filter(Boolean);
    chipsEl.innerHTML = chips.map((c, i) =>
      `<span class="lens-chip">${chipIcons[i % chipIcons.length]}<span>${c}</span></span>`).join("");

    const details = (cell.getAttribute("data-details") || "")
      .split("|").map((s) => s.trim()).filter(Boolean);
    detailsEl.innerHTML = details.map((d, i) => {
      const [k, v] = d.split("::");
      return `<div class="lens-det">${detIcons[i % detIcons.length]}<div><span class="lens-det-k">${k || ""}</span><span class="lens-det-v">${v || ""}</span></div></div>`;
    }).join("");

    if (waEl) waEl.setAttribute("data-wa-msg", `Hola! Me interesa el modelo "${name}"${price ? " (" + price + ")" : ""}. ¿Me pasás info?`);
  };

  const go = (index) => {
    current = (index + cells.length) % cells.length;   // navegación circular
    render(cells[current]);
  };

  const open = (cell) => {
    cells = getCards();                       // recalcula según lo visible
    current = cells.indexOf(cell);
    render(cell);
    lastFocused = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("lens-open");
    modal.querySelector(".lens-close")?.focus();
  };

  const close = () => {
    closeZoom();
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lens-open");
    if (lastFocused) lastFocused.focus();
  };

  // ---- Zoom de la foto (mobile) ----
  const openZoom = () => {
    if (!zoom) return;
    zoomImg.src = imgEl.src;
    zoomImg.alt = imgEl.alt;
    buildThumbs(zoomThumbs, imgEl.src, imgEl.alt, (s) => { zoomImg.src = s; imgEl.src = s; });
    zoom.classList.add("open");
    zoom.setAttribute("aria-hidden", "false");
  };
  const closeZoom = () => {
    if (!zoom) return;
    zoom.classList.remove("open");
    zoom.setAttribute("aria-hidden", "true");
  };
  const zoomOpen = () => zoom && zoom.classList.contains("open");

  if (imgEl) {
    imgEl.addEventListener("click", () => { if (window.innerWidth <= 860) openZoom(); });
  }
  zoom?.querySelectorAll("[data-zoom-close]").forEach((b) => b.addEventListener("click", closeZoom));
  // Tocar fuera de la foto (el fondo del stage) cierra el zoom
  zoomStage?.addEventListener("click", (e) => { if (e.target === zoomStage) closeZoom(); });

  // Delegación: funciona también con cards generadas dinámicamente (catálogo)
  document.addEventListener("click", (e) => {
    if (e.target.closest(".lens-modal")) return;          // clicks dentro del modal
    const card = e.target.closest(CARD_SEL);
    if (card) open(card);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = document.activeElement?.closest?.(CARD_SEL);
    if (card && !card.matches("a, button")) { e.preventDefault(); open(card); }
  });
  closers.forEach((c) => c.addEventListener("click", close));
  prevBtn?.addEventListener("click", () => go(current - 1));
  nextBtn?.addEventListener("click", () => go(current + 1));
  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") { if (zoomOpen()) closeZoom(); else close(); }
    else if (zoomOpen()) return;
    else if (e.key === "ArrowLeft") go(current - 1);
    else if (e.key === "ArrowRight") go(current + 1);
  });
})();

/* ------------------------------------------------------------
   Carrusel "Nuestros favoritos" — full width, loop infinito,
   autoplay 5s, pausa en hover, flechas y dots
------------------------------------------------------------ */
(function initCarousel() {
  const root = document.querySelector("[data-carousel]");
  if (!root) return;

  const track = root.querySelector("[data-carousel-track]");
  const originals = Array.from(track.children);
  const total = originals.length;
  if (!total) return;

  const prevBtn = root.querySelector("[data-carousel-prev]");
  const nextBtn = root.querySelector("[data-carousel-next]");
  const dotsWrap = document.querySelector("[data-carousel-dots]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Clones a cada lado para simular loop continuo (>= máximo de cards visibles)
  const COPIES = Math.min(3, total);
  originals.slice(-COPIES).reverse().forEach((n) => {
    const c = n.cloneNode(true); c.classList.add("is-clone"); track.insertBefore(c, track.firstChild);
  });
  originals.slice(0, COPIES).forEach((n) => {
    const c = n.cloneNode(true); c.classList.add("is-clone"); track.appendChild(c);
  });
  const all = Array.from(track.children);

  // Si una foto aún no existe (placeholder), se oculta y queda el fondo premium
  track.querySelectorAll(".fav-photo img").forEach((img) => {
    const hide = () => { img.style.display = "none"; };
    img.addEventListener("error", hide);
    if (img.complete && img.naturalWidth === 0) hide();
  });

  let index = COPIES;          // primera card real
  let timer = null;
  let animating = false;

  const visible = () => parseInt(getComputedStyle(root).getPropertyValue("--visible")) || 1;
  const realIndex = () => (((index - COPIES) % total) + total) % total;

  const position = (anim = true) => {
    track.classList.toggle("no-anim", !anim);
    const x = all[index].offsetLeft - all[0].offsetLeft;
    track.style.transform = `translateX(${-x}px)`;
    if (!anim) void track.offsetWidth;   // fuerza reflow para que el salto sea instantáneo
    const center = index + Math.floor(visible() / 2);
    all.forEach((el, i) => el.classList.toggle("is-center", i === center && visible() > 1));
    if (dotsWrap) {
      const ri = realIndex();
      Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle("is-active", i === ri));
    }
  };

  const go = (dir) => {
    if (animating) return;
    animating = true;
    index += dir;
    position(true);
  };

  track.addEventListener("transitionend", (e) => {
    if (e.target !== track || e.propertyName !== "transform") return;
    animating = false;
    if (index >= total + COPIES) { index -= total; position(false); }
    else if (index < COPIES) { index += total; position(false); }
  });

  if (dotsWrap) {
    for (let i = 0; i < total; i++) {
      const d = document.createElement("button");
      d.type = "button"; d.className = "carousel-dot";
      d.setAttribute("aria-label", `Ir a la categoría ${i + 1}`);
      d.addEventListener("click", () => { if (animating) return; index = COPIES + i; position(true); restart(); });
      dotsWrap.appendChild(d);
    }
  }

  const start = () => { if (reduce) return; stop(); timer = setInterval(() => go(1), 5000); };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const restart = () => { stop(); start(); };

  prevBtn?.addEventListener("click", () => { go(-1); restart(); });
  nextBtn?.addEventListener("click", () => { go(1); restart(); });
  root.addEventListener("mouseenter", stop);    // pausa en hover
  root.addEventListener("mouseleave", start);
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => position(false), 150); });

  position(false);
  start();
})();

/* ------------------------------------------------------------
   Año dinámico en el footer
------------------------------------------------------------ */
(function setYear() {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
