/* VP Media — sidans logik.
 * Bilderna läses från galleri.json, som byggs automatiskt från mappen bilder/.
 */
(() => {
  // Kontaktformuläret skickas via FormSubmit (gratis). Efter första aktiveringen
  // kan adressen bytas mot den slumpade kod FormSubmit mejlar, så syns inte e-posten i koden.
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/vilhelm.persson2007@gmail.com";

  const $ = (s, el = document) => el.querySelector(s);
  const year = new Date().getFullYear();
  $("#year").textContent = year;
  document.querySelectorAll(".year-now").forEach(e => (e.textContent = year));

  /* ---------- Skydd mot högerklick / dra bilder ---------- */
  const isProtected = t => t.closest && t.closest("img, .protect, .tile, .gallery, .lightbox figure");
  document.addEventListener("contextmenu", e => { if (isProtected(e.target)) e.preventDefault(); });
  document.addEventListener("dragstart", e => { if (isProtected(e.target)) e.preventDefault(); });

  /* ---------- Nav ---------- */
  const nav = $(".nav");
  const burger = $(".burger");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 40), { passive: true });
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  document.querySelectorAll(".nav-links a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); document.body.style.overflow = "";
  }));

  /* ---------- Exempelbilder (visas tills riktiga bilder finns) ---------- */
  function placeholder(label, i, w, h) {
    const hue = [150, 160, 140, 165, 135][i % 5];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="hsl(${hue},55%,16%)"/><stop offset="1" stop-color="#1B1F1E"/></linearGradient></defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <g stroke="rgba(169,201,176,.18)" stroke-width="2">${Array.from({ length: 6 }, (_, k) =>
        `<line x1="${-200 + k * 90}" y1="${h}" x2="${200 + k * 90 + w * .4}" y2="0"/>`).join("")}</g>
      <text x="${w / 2}" y="${h / 2 + Math.min(w, h) / 14}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${Math.round(Math.min(w, h) / 5)}" fill="rgba(238,242,236,.9)">${label.toUpperCase()}</text>
      <text x="${w / 2}" y="${h / 2 + Math.min(w, h) / 14 + 50}" text-anchor="middle" font-family="Arial" font-size="26" fill="#A9C9B0">Exempelbild ${String(i + 1).padStart(2, "0")}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function demoData() {
    const sizes = [[1200, 800], [900, 1200], [1200, 900], [1000, 1250], [1200, 750], [1200, 1200]];
    const bilder = [];
    for (let i = 0; i < 6; i++) {
      ["bilar", "sport"].forEach((kat, k) => { // varva kategorierna
        const [w, h] = sizes[(i + k * 3) % sizes.length];
        const src = placeholder(kat === "bilar" ? "Bilar" : "Sport", i * 2 + k, w, h);
        bilder.push({ kategori: kat, thumb: src, full: src, w, h, alt: `Exempelbild ${kat}` });
      });
    }
    return {
      demo: true,
      kategorier: [{ id: "sport", namn: "Sport" }, { id: "bilar", namn: "Bilar" }],
      bilder,
      hero: null,
      om: { full: placeholder("Om mig", 3, 800, 1000) }
    };
  }

  /* ---------- Ladda galleriet ---------- */
  fetch("galleri.json", { cache: "no-cache" })
    .then(r => (r.ok ? r.json() : null))
    .catch(() => null)
    .then(data => render(data && data.bilder && data.bilder.length ? data : demoData()));

  function render(data) {
    const { bilder, kategorier } = data;
    $("#demo-note").hidden = !data.demo;
    $('[data-count="alla"]').textContent = `(${String(bilder.length).padStart(2, "0")})`;

    // Hero + utvalt kort
    const heroSrc = data.hero ? data.hero.full : bilder[0] && !data.demo ? bilder[0].full : null;
    if (heroSrc) $("#hero-img").style.backgroundImage = `url("${heroSrc}")`;
    const feat = bilder.find(b => !data.hero || b.full !== data.hero.full) || bilder[0];
    if (feat) {
      $("#feature-img").style.backgroundImage = `url("${feat.thumb}")`;
      const k = kategorier.find(k => k.id === feat.kategori);
      $("#feature-cat").textContent = "/" + (k ? k.namn : feat.kategori);
    }
    if (data.om) $("#about-img").style.backgroundImage = `url("${data.om.full}")`;

    // Filter
    const filters = $("#filters");
    const count = id => bilder.filter(b => id === "alla" || b.kategori === id).length;
    [{ id: "alla", namn: "Alla" }, ...kategorier].forEach((k, i) => {
      const btn = document.createElement("button");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", i === 0);
      btn.innerHTML = `${k.namn}<small>(${count(k.id)})</small>`;
      btn.addEventListener("click", () => {
        filters.querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", b === btn));
        document.querySelectorAll(".tile").forEach(t =>
          t.classList.toggle("hide", k.id !== "alla" && t.dataset.kat !== k.id));
      });
      filters.appendChild(btn);
    });

    // Rutor
    const gallery = $("#gallery");
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" })
      : null;
    bilder.forEach((b, i) => {
      const t = document.createElement("button");
      t.className = "tile";
      t.dataset.kat = b.kategori;
      t.dataset.i = i;
      const k = kategorier.find(k => k.id === b.kategori);
      t.innerHTML = `<img src="${b.thumb}" alt="${b.alt || ""}" width="${b.w}" height="${b.h}" loading="lazy" decoding="async" draggable="false">
        <span class="cap"><span>${k ? k.namn : b.kategori}</span><span>↗</span></span>`;
      t.addEventListener("click", () => openLb(i));
      gallery.appendChild(t);
      io ? io.observe(t) : t.classList.add("in");
    });

    /* ---------- Lightbox ---------- */
    const lb = $("#lightbox"), img = $("#lb-img"), cap = $("#lb-cap");
    let cur = 0;
    const visible = () => [...document.querySelectorAll(".tile:not(.hide)")].map(t => +t.dataset.i);
    function show(i) {
      cur = i; const b = bilder[i];
      img.src = b.full; img.alt = b.alt || "";
      const v = visible();
      cap.textContent = `${v.indexOf(i) + 1} / ${v.length}${b.alt ? " — " + b.alt : ""}`;
    }
    function openLb(i) { show(i); lb.hidden = false; document.body.style.overflow = "hidden"; }
    function closeLb() { lb.hidden = true; document.body.style.overflow = ""; }
    function step(d) { const v = visible(); show(v[(v.indexOf(cur) + d + v.length) % v.length]); }
    $(".lb-close").onclick = closeLb;
    $(".lb-prev").onclick = () => step(-1);
    $(".lb-next").onclick = () => step(1);
    lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
    addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    let x0 = null;
    lb.addEventListener("touchstart", e => (x0 = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------- Kontaktformulär ---------- */
  const form = $("#contact-form"), status = $("#form-status");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach(f => {
      const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle("invalid", bad); if (bad) ok = false;
    });
    if (!ok) { status.className = "form-status err"; status.textContent = "Fyll i namn, en giltig e-post och ett meddelande."; return; }

    const btn = form.querySelector("button");
    btn.disabled = true; status.className = "form-status"; status.textContent = "Skickar…";
    const body = Object.fromEntries(new FormData(form));
    body._subject = `Ny förfrågan från VP Media-sidan: ${body.typ}`;
    body._template = "table";
    body._replyto = body.email;
    try {
      const r = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === "false" || j.success === false) throw new Error(j.message || r.status);
      form.reset();
      status.className = "form-status ok";
      status.textContent = "Tack! Din förfrågan är skickad. Jag hör av mig så snart jag kan.";
    } catch (err) {
      status.className = "form-status err";
      status.textContent = "Något gick fel. Försök igen om en stund.";
    } finally { btn.disabled = false; }
  });
})();
