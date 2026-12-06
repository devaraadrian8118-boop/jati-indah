/* =============================================================================
 * JATI INDAH PURWOREJO — Interaksi & Motion (GSAP)
 * Modul: binding config, render, split-text, loader, hero, scroll reveal,
 * parallax, band, navigasi + tirai transisi, menu mobile, galeri + lightbox,
 * skeleton shimmer, tombol (ripple/press), kartu interaktif, form WhatsApp.
 * ========================================================================== */
(function () {
  "use strict";

  var CFG = window.JI_CONFIG;
  if (!CFG) { console.error("JI_CONFIG belum dimuat."); return; }

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasGsap = typeof window.gsap !== "undefined";
  var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = CFG.motion.reducedMotion === "auto" ? reducedQuery.matches : !!CFG.motion.reducedMotion;
  var animate = hasGsap && !reduced;
  var gsap = window.gsap;

  if (hasGsap) {
    gsap.registerPlugin(window.ScrollTrigger, window.ScrollToPlugin);
    gsap.config({ nullTargetWarn: false });
  }
  if (!animate) document.body.classList.add("no-motion");

  /* --- Util --------------------------------------------------------------- */
  function rupiah(n) { return "Rp" + Number(n).toLocaleString("id-ID"); }
  function icon(name, cls) {
    return '<svg class="icon ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function getPath(obj, path) {
    return path.split(".").reduce(function (o, k) { return o && o[k]; }, obj);
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function tanggalIndo(iso) {
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }

  /* --- Binding data bisnis ------------------------------------------------ */
  function bindConfig() {
    $$("[data-bind]").forEach(function (el) {
      var v = getPath(CFG, el.getAttribute("data-bind"));
      if (v != null) el.textContent = v;
    });
    $$("[data-href]").forEach(function (el) {
      var v = getPath(CFG, el.getAttribute("data-href"));
      if (v != null) el.setAttribute("href", v);
    });
    [["#heroImage", "hero"], ["#aboutImage", "about"], ["#aboutImageSub", "aboutSecondary"], ["#bandImage", "band"]].forEach(function (m) {
      var img = $(m[0]); if (!img) return;
      if (img.getAttribute("src") !== CFG.images[m[1]]) img.src = CFG.images[m[1]];
      if (CFG.imageAlt && CFG.imageAlt[m[1]]) img.alt = CFG.imageAlt[m[1]];
    });
    var note = $(".gallery-note");
    if (note && CFG.gallery.some(function (g) { return g.placeholder; })) note.hidden = false;
    $("#heroPackageCount").textContent = CFG.packages.length;
    $("#heroFacilityCount").textContent = CFG.facilities.length;
    $("#heroMinPrice").textContent = rupiah(Math.min.apply(null, CFG.packages.map(function (p) { return p.price; })));
    $("#year").textContent = new Date().getFullYear();
    var q = encodeURIComponent(CFG.business.mapsEmbedQuery);
    $("#mapsFrame").src = "https://www.google.com/maps?q=" + q + "&z=16&output=embed";
    document.title = CFG.business.name + " — Gedung Pertemuan & Penyewaan Venue";
    injectJsonLd();
  }

  function injectJsonLd() {
    var b = CFG.business;
    var data = {
      "@context": "https://schema.org",
      "@type": "EventVenue",
      name: b.name,
      address: { "@type": "PostalAddress", streetAddress: b.address, addressCountry: "ID" },
      telephone: b.phoneIntl,
      sameAs: [b.instagramUrl, b.mapsUrl],
    };
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  /* --- Render: fasilitas -------------------------------------------------- */
  function renderFacilities() {
    $("#facilityGrid").innerHTML = CFG.facilities.map(function (f, i) {
      return (
        '<article class="facility-card">' +
        '<span class="facility-num">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<div class="facility-icon">' + icon(f.icon) + "</div>" +
        "<h3>" + esc(f.title) + "</h3><p>" + esc(f.desc) + "</p></article>"
      );
    }).join("");
  }

  /* --- Render: paket ------------------------------------------------------ */
  function renderPackages() {
    $("#packageGrid").innerHTML = CFG.packages.map(function (p, i) {
      var fac = p.facilities.map(function (f) {
        return "<li>" + icon("check") + "<span>" + esc(f) + "</span></li>";
      }).join("");
      return (
        '<article class="package-card' + (p.featured ? " is-featured" : "") + '" data-package-card="' + p.id + '">' +
        (p.badge ? '<span class="package-badge">' + esc(p.badge) + "</span>" : "") +
        '<span class="package-selected">' + icon("check") + "Dipilih</span>" +
        '<span class="package-index">Paket ' + String(i + 1).padStart(2, "0") + "</span>" +
        '<h3 class="package-name">' + esc(p.name) + "</h3>" +
        '<p class="package-price">' + rupiah(p.price) + "<small>Harga sewa</small></p>" +
        '<div class="package-divider"></div>' +
        '<ul class="package-facilities">' + fac + "</ul>" +
        '<button type="button" class="btn ' + (p.featured ? "btn-primary" : "btn-glass") + ' package-btn" data-package-id="' + p.id + '">' +
        "<span>Pesan Paket Ini</span>" + icon("arrow-right") + "</button></article>"
      );
    }).join("");
  }

  /* --- Render: galeri ----------------------------------------------------- */
  var galleryItems = [];
  function renderGallery() {
    var cats = ["Semua"].concat(CFG.gallery.map(function (g) { return g.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    $("#galleryFilters").innerHTML = cats.map(function (c, i) {
      return '<button type="button" class="gallery-filter' + (i === 0 ? " is-active" : "") + '" data-filter="' + esc(c) + '">' + esc(c) + "</button>";
    }).join("");
    $("#galleryGrid").innerHTML = CFG.gallery.map(function (g, i) {
      return (
        '<button type="button" class="gallery-item ' + (g.span ? "span-" + g.span : "") + '" data-index="' + i + '" data-category="' + esc(g.category) + '" aria-label="Perbesar foto: ' + esc(g.title) + '">' +
        '<figure class="media" data-parallax="0.08"><div class="media-inner"><img src="' + g.src + '" alt="' + esc(g.alt) + '" loading="lazy" decoding="async"></div></figure>' +
        (g.placeholder ? '<span class="gallery-placeholder">Ilustrasi</span>' : "") +
        '<span class="gallery-zoom">' + icon("maximize-2") + "</span>" +
        '<span class="gallery-overlay"><span class="gallery-cat">' + esc(g.category) + '</span><span class="gallery-title">' + esc(g.title) + "</span></span>" +
        "</button>"
      );
    }).join("");
    galleryItems = $$(".gallery-item");
  }

  /* --- Render: opsi form -------------------------------------------------- */
  function renderFormOptions() {
    $("#fPackage").innerHTML = '<option value="" disabled selected>Pilih paket sewa</option>' +
      CFG.packages.map(function (p) {
        return '<option value="' + p.id + '">' + esc(p.name) + " — " + rupiah(p.price) + "</option>";
      }).join("");
    $("#fEvent").innerHTML = '<option value="" disabled selected>Pilih jenis acara</option>' +
      CFG.eventTypes.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + "</option>"; }).join("");
    $("#fDate").min = todayISO();
  }

  /* --- Split text (masking per kata, tanpa SplitText) --------------------- */
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      if (!node.textContent.trim()) return;
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var w = document.createElement("span"); w.className = "word";
        var inner = document.createElement("span"); inner.className = "word-inner"; inner.textContent = part;
        w.appendChild(inner); frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
    var words = $$(".word-inner", el);
    el.__words = words;
    return words;
  }
  function wordsIn(el) { gsap.set(el.__words || [], { yPercent: 115, rotate: 5 }); }
  function wordsOut(el, vars) {
    return gsap.to(el.__words || [], Object.assign({ yPercent: 0, rotate: 0, duration: 0.95, stagger: 0.045, ease: "power4.out" }, vars || {}));
  }

  /* --- Loader + Hero intro ------------------------------------------------ */
  function heroReady() {
    return new Promise(function (resolve) {
      var img = $("#heroImage");
      if (!img || (img.complete && img.naturalWidth)) return resolve();
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
      setTimeout(resolve, 2600); // jangan menahan pengunjung terlalu lama
    });
  }

  function initHeroPointer() {
    if (!animate || !window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    var hero = $(".hero"), chip = $(".hero-chip"), card = $(".hero-card");
    if (!hero || !chip || !card) return;
    var q = function (el, prop, d) { return gsap.quickTo(el, prop, { duration: d, ease: "power3.out" }); };
    var cx = q(chip, "x", 0.9), cy = q(chip, "y", 0.9), kx = q(card, "x", 1.1), ky = q(card, "y", 1.1);
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      cx(nx * -36); cy(ny * -26); kx(nx * 32); ky(ny * 24);
    });
  }

  function initIntro() {
    var loader = $("#loader");
    if (!animate) { if (loader) loader.style.display = "none"; return; }

    var heroTitle = $(".hero-title");
    var heroWords = splitWords(heroTitle);
    var descWords = splitWords($(".hero-desc"));

    gsap.set("#navbar", { y: -24, opacity: 0 });
    gsap.set(".hero-eyebrow", { opacity: 0, y: 16 });
    gsap.set(heroWords, { yPercent: 115, rotate: 5 });
    gsap.set(descWords, { opacity: 0, y: 14 });
    gsap.set(".hero-cta .btn", { opacity: 0, y: 18 });
    gsap.set(".hero-meta-item, .hero-meta-sep", { opacity: 0, y: 14 });
    gsap.set(".hero-media", { clipPath: "inset(0 0 100% 0)" });
    gsap.set(".hero-media img", { scale: 1.18 });
    gsap.set(".hero-chip, .hero-card", { opacity: 0, y: 16, scale: 0.96 });
    gsap.set(".hero-scroll", { opacity: 0 });

    var hero = gsap.timeline({ paused: true, onComplete: initHeroPointer })
      .to("#navbar", { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0)
      .to(".hero-eyebrow", { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.1)
      .to(heroWords, { yPercent: 0, rotate: 0, duration: 0.95, stagger: 0.05, ease: "power4.out" }, 0.2)
      .to(".hero-media", { clipPath: "inset(0 0 0% 0)", duration: 1.1, ease: "power4.inOut" }, 0.35)
      .to(".hero-media img", { scale: 1, duration: 1.5, ease: "power3.out" }, 0.35)
      .to(descWords, { opacity: 1, y: 0, duration: 0.45, stagger: 0.012, ease: "power2.out" }, 0.8)
      .to(".hero-cta .btn", { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, 1.1)
      .to(".hero-meta-item, .hero-meta-sep", { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power3.out" }, 1.3)
      .to(".hero-chip, .hero-card", { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.1, ease: "back.out(1.6)" }, 1.4)
      .to(".hero-scroll", { opacity: 1, duration: 0.4 }, 1.6);

    // Loader: logo muncul → bar mengisi → menunggu foto hero → wipe ke hero
    var bar = $(".loader-bar span");
    gsap.timeline()
      .from(".loader-mark", { opacity: 0, y: 12, duration: 0.32, ease: "power3.out" })
      .from(".loader-name", { opacity: 0, y: 10, duration: 0.32, ease: "power3.out" }, "-=0.18")
      .from(".loader-sub", { opacity: 0, duration: 0.22 }, "-=0.18")
      .to(bar, { scaleX: 0.72, duration: 0.8, ease: "power2.out" }, "-=0.1");

    var minWait = new Promise(function (r) { setTimeout(r, Math.max(0.6, CFG.motion.loaderDuration || 1.15) * 1000 * 0.75); });
    Promise.all([heroReady(), minWait]).then(function () {
      gsap.timeline({ onComplete: function () { loader.remove(); } })
        .to(bar, { scaleX: 1, duration: 0.25, ease: "power2.inOut" })
        .to(".loader-inner", { opacity: 0, y: -14, duration: 0.22, ease: "power2.in" })
        .add(function () { hero.play(); }, "-=0.05")
        .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 0.55, ease: "power4.inOut" }, "-=0.02");
    });
  }

  /* --- Scroll reveal + heading + parallax --------------------------------- */
  function initScroll() {
    if (!animate) return;
    var ST = window.ScrollTrigger;

    // Heading section (masking per kata)
    $$("[data-split]").forEach(function (el) {
      if (el.classList.contains("hero-title") || el.classList.contains("band-quote") || el.classList.contains("hero-desc")) return;
      splitWords(el);
      wordsIn(el);
      wordsOut(el, { scrollTrigger: { trigger: el, start: "top 86%", once: true } });
    });

    // Fade-up + blur-to-clear
    $$(".reveal").forEach(function (el) {
      gsap.fromTo(el, { opacity: 0, y: 28, filter: "blur(6px)" }, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Stagger kartu
    [["#facilityGrid", ".facility-card", 0.09], ["#packageGrid", ".package-card", 0.12]].forEach(function (cfg) {
      var trigger = $(cfg[0]); if (!trigger) return;
      gsap.from(cfg[1], {
        opacity: 0, y: 36, duration: 0.85, stagger: cfg[2], ease: "power3.out",
        scrollTrigger: { trigger: trigger, start: "top 85%", once: true },
      });
    });

    // Foto Tentang: tirai clip-path saat masuk viewport
    $$(".about-media .media").forEach(function (fig, i) {
      gsap.fromTo(fig, { clipPath: "inset(0% 0% 100% 0% round 28px)" }, {
        clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.25, ease: "power4.inOut", delay: i * 0.18, clearProps: "clipPath",
        scrollTrigger: { trigger: fig, start: "top 86%", once: true },
      });
    });

    // Galeri: tiap foto terbuka (wipe + zoom-out) tepat saat masuk layar
    var gItems = $$(".gallery-item");
    if (gItems.length) {
      gsap.set(gItems, { clipPath: "inset(100% 0% 0% 0% round 22px)" });
      gsap.set($$(".gallery-item img"), { scale: 1.3 });
      ST.batch(gItems, {
        start: "top 92%", once: true,
        onEnter: function (batch) {
          gsap.to(batch, { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.15, ease: "power4.inOut", stagger: 0.1, clearProps: "clipPath" });
          gsap.to(batch.map(function (el) { return $("img", el); }), { scale: 1, duration: 1.6, ease: "power3.out", stagger: 0.1, clearProps: "transform" });
        },
      });
    }

    // Hero: teks & foto bergerak berbeda kecepatan saat meninggalkan layar
    if (CFG.motion.parallax) {
      gsap.to(".hero-copy", { yPercent: -9, opacity: 0.35, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-visual", { yPercent: 5, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }

    initBand();

    // Parallax inner-image (frame tetap, gambar dalam bergeser) — pola referensi
    if (CFG.motion.parallax) {
      $$("[data-parallax]").forEach(function (fig) {
        var inner = $(".media-inner", fig); if (!inner) return;
        var speed = parseFloat(fig.getAttribute("data-parallax")) || 0.1;
        var move = Math.min(7, speed * 60);
        gsap.fromTo(inner, { yPercent: -move }, {
          yPercent: move, ease: "none",
          scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: 0.8 },
        });
      });
    }

    window.addEventListener("load", function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }

  /* --- Band: foto melebar dari kartu → full-bleed mengikuti scroll ---------- */
  function initBand() {
    var band = $(".band"); if (!band) return;
    var frame = $(".band-frame", band), img = $("img", frame), quote = $(".band-quote", band);
    splitWords(quote); wordsIn(quote);
    gsap.set(frame, { clipPath: "inset(10% 8% 10% 8% round 34px)" });
    gsap.to(frame, {
      clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
      scrollTrigger: { trigger: band, start: "top 82%", end: "top 6%", scrub: 0.6 },
    });
    gsap.fromTo(img, { scale: 1.22 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: band, start: "top 82%", end: "bottom 35%", scrub: 0.6 },
    });
    wordsOut(quote, { duration: 1.1, stagger: 0.055, scrollTrigger: { trigger: band, start: "top 28%", once: true } });
  }

  /* --- Skeleton shimmer: foto & peta -------------------------------------- */
  function watchImage(img) {
    var box = img.closest(".media");
    if (!box || img.__watched) return;
    img.__watched = true;
    if (img.complete && img.naturalWidth > 0) return;
    box.classList.add("is-loading");
    var done = function () { box.classList.remove("is-loading"); };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  }
  function initSkeletons() {
    $$(".media img").forEach(watchImage);
    var map = $(".location-map"), frame = $("#mapsFrame");
    if (map && frame) {
      map.classList.add("is-loading");
      var clear = function () { map.classList.remove("is-loading"); };
      frame.addEventListener("load", clear, { once: true });
      setTimeout(clear, 7000); // jaga-jaga bila embed gagal dimuat
    }
  }

  /* --- Tombol & kartu: hover lift, press, ripple (semua via GSAP) ---------- */
  function ripple(el, x, y) {
    var r = el.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 2.4;
    var px = (x == null ? r.left + r.width / 2 : x) - r.left;
    var py = (y == null ? r.top + r.height / 2 : y) - r.top;
    var dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.cssText = "width:" + size + "px;height:" + size + "px;left:" + (px - size / 2) + "px;top:" + (py - size / 2) + "px";
    el.appendChild(dot);
    gsap.fromTo(dot, { scale: 0, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.85, ease: "power2.out", onComplete: function () { dot.remove(); } });
  }

  function cardPress(card) {
    gsap.fromTo(card, { "--shine": -40 }, { "--shine": 150, duration: 0.9, ease: "power2.out" });
    var ring = document.createElement("span");
    ring.className = "pulse-ring";
    card.appendChild(ring);
    gsap.fromTo(ring, { opacity: 0.8, scale: 1 }, { opacity: 0, scale: 1.06, duration: 0.75, ease: "power2.out", onComplete: function () { ring.remove(); } });
  }
  function facilityPress(card) {
    var ic = $(".facility-icon", card);
    if (ic) gsap.fromTo(ic, { rotate: -16, scale: 0.9 }, { rotate: 0, scale: 1, duration: 0.9, ease: "elastic.out(1,0.35)" });
  }

  function initInteractions() {
    if (!animate) return;
    var canHover = window.matchMedia("(hover:hover)").matches;
    var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

    // [selector, skala saat ditekan, efek tambahan]
    var PRESS = [
      [".btn", 0.95, function (el, e) { ripple(el, e.clientX, e.clientY); }],
      [".gallery-filter", 0.93, function (el, e) { ripple(el, e.clientX, e.clientY); }],
      [".lightbox-btn, .nav-toggle, .footer-social a, .mobile-social a", 0.86, function (el, e) { ripple(el, e.clientX, e.clientY); }],
      [".package-card", 0.978, function (el) { cardPress(el); }],
      [".facility-card", 0.968, function (el) { facilityPress(el); }],
      [".gallery-item", 0.965, null],
    ];
    var active = [];

    document.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      PRESS.forEach(function (p) {
        var el = e.target.closest(p[0]);
        if (!el || el.disabled) return;
        active.push(el);
        gsap.to(el, { scale: p[1], duration: 0.13, ease: "power2.out", overwrite: "auto" });
        if (p[2]) p[2](el, e);
      });
    }, { passive: true });

    function release() {
      active.splice(0).forEach(function (el) {
        gsap.to(el, { scale: 1, duration: 0.8, ease: "elastic.out(1,0.38)", overwrite: "auto" });
      });
    }
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", release);

    // Aktivasi keyboard (Enter / Space) tidak memicu pointerdown → beri ripple di tengah
    document.addEventListener("click", function (e) {
      if (e.detail !== 0) return;
      var el = e.target.closest(".btn, .gallery-filter");
      if (el) { ripple(el); gsap.fromTo(el, { scale: 0.95 }, { scale: 1, duration: 0.8, ease: "elastic.out(1,0.38)" }); }
    });

    // Hover lift
    if (canHover) {
      var LIFT = [[".btn", 2], [".facility-card", 5], [".footer-social a", 3], [".mobile-social a", 2]];
      document.addEventListener("pointerover", function (e) {
        if (e.pointerType === "touch") return;
        LIFT.forEach(function (p) {
          var el = e.target.closest(p[0]);
          if (el && !el.contains(e.relatedTarget)) gsap.to(el, { y: -p[1], duration: 0.4, ease: "power3.out", overwrite: "auto" });
        });
      });
      document.addEventListener("pointerout", function (e) {
        if (e.pointerType === "touch") return;
        LIFT.forEach(function (p) {
          var el = e.target.closest(p[0]);
          if (el && !el.contains(e.relatedTarget)) gsap.to(el, { y: 0, duration: 0.6, ease: "power3.out", overwrite: "auto" });
        });
      });
    }

    // Kartu paket: spotlight emas + miring 3D mengikuti kursor
    $$(".package-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (fine && CFG.motion.tilt) {
          gsap.to(card, { rotationY: (px - 0.5) * 8, rotationX: -(py - 0.5) * 8, y: -8, transformPerspective: 1100, duration: 0.5, ease: "power3.out", overwrite: "auto" });
        } else if (fine) {
          gsap.to(card, { y: -8, duration: 0.45, ease: "power3.out", overwrite: "auto" });
        }
      });
      card.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "touch") return;
        gsap.to(card, { rotationX: 0, rotationY: 0, y: 0, duration: 0.9, ease: "power3.out", overwrite: "auto" });
      });
    });
  }

  /* --- Tanda paket terpilih (sinkron dengan form) ------------------------- */
  function markSelected(id) {
    $$(".package-card").forEach(function (c) {
      var on = c.getAttribute("data-package-card") === id;
      var was = c.classList.contains("is-selected");
      c.classList.toggle("is-selected", on);
      var tag = $(".package-selected", c);
      if (!tag || !animate) return;
      if (on && !was) gsap.fromTo(tag, { scale: 0.55, opacity: 0, y: 8 }, { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "back.out(2.2)" });
      if (!on && was) gsap.set(tag, { clearProps: "all" });
    });
  }

  /* --- Tirai transisi halaman (dipakai bila tujuan jauh) ------------------- */
  var curtainBusy = false;
  function go(hash) {
    var target = $(hash); if (!target) return 0;
    var offset = navHeight() + 14;
    var y = target.getBoundingClientRect().top + window.pageYOffset - offset;
    var far = Math.abs(y - window.pageYOffset) > window.innerHeight * 1.3;
    if (!animate || !CFG.motion.pageTransition || !far) { scrollToHash(hash); return 1050; }
    if (curtainBusy) return 0;
    curtainBusy = true;

    var wrap = $("#curtain"), panels = $$(".curtain-panel", wrap), label = $(".curtain-label", wrap);
    $("#curtainLabel").textContent = target.getAttribute("data-title") || "";
    var heading = $("[data-split]", target);

    gsap.set(wrap, { visibility: "visible", pointerEvents: "auto" });
    gsap.set(panels, { transformOrigin: "50% 100%", scaleY: 0 });
    gsap.set(label, { opacity: 0, y: 26 });

    gsap.timeline({
      onComplete: function () {
        gsap.set(wrap, { visibility: "hidden", pointerEvents: "none" });
        curtainBusy = false;
        window.ScrollTrigger.refresh();
      },
    })
      .to(panels, { scaleY: 1, duration: 0.6, stagger: 0.07, ease: "power4.inOut" })
      .to(label, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, "-=0.3")
      .add(function () { window.scrollTo(0, y); window.ScrollTrigger.update(); }, "+=0.1")
      .to(label, { opacity: 0, y: -20, duration: 0.3, ease: "power2.in" }, "+=0.3")
      .set(panels, { transformOrigin: "50% 0%" })
      .to(panels, { scaleY: 0, duration: 0.6, stagger: 0.07, ease: "power4.inOut" }, "-=0.05")
      .add(function () {
        if (heading && heading.__words) { wordsIn(heading); wordsOut(heading, { overwrite: true, delay: 0.05 }); }
      }, "-=0.5");
    return 2300;
  }

  /* --- Navigasi: smooth scroll, active state, scrolled -------------------- */
  function navHeight() { return $("#navbar").offsetHeight || 76; }

  function scrollToHash(hash) {
    var target = $(hash); if (!target) return;
    var offset = navHeight() + 14;
    if (animate) {
      gsap.to(window, { duration: 1.05, ease: "power3.inOut", scrollTo: { y: target, offsetY: offset, autoKill: true } });
    } else {
      var y = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo(0, y);
    }
  }

  function initNav() {
    var navbar = $("#navbar");
    var links = $$(".nav-link");
    var sections = $$("[data-section]");

    function onScroll() {
      navbar.classList.toggle("is-scrolled", window.pageYOffset > 40);
      var pos = window.pageYOffset + navHeight() + 120;
      var current = sections[0];
      sections.forEach(function (s) { if (s.offsetTop <= pos) current = s; });
      links.forEach(function (l) {
        l.classList.toggle("is-active", l.getAttribute("href") === "#" + current.id);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-scroll]");
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return;
      e.preventDefault();
      closeMenu();
      go(href);
      if (history.replaceState) history.replaceState(null, "", href);
    });

    if (location.hash && $(location.hash)) {
      setTimeout(function () { scrollToHash(location.hash); }, animate ? 1900 : 60);
    }
  }

  /* --- Menu mobile -------------------------------------------------------- */
  var menuOpen = false, menuTl = null;
  function initMenu() {
    var toggle = $("#navToggle"), menu = $("#mobileMenu");
    if (animate) {
      menuTl = gsap.timeline({ paused: true, onReverseComplete: function () { gsap.set(menu, { visibility: "hidden" }); } })
        .set(menu, { visibility: "visible" })
        .to(menu, { opacity: 1, duration: 0.4, ease: "power2.out" })
        .from(".mobile-link", { y: 26, opacity: 0, duration: 0.5, stagger: 0.06, ease: "power3.out" }, "-=0.2")
        .from(".mobile-foot", { y: 16, opacity: 0, duration: 0.4, ease: "power3.out" }, "-=0.3");
    }
    toggle.addEventListener("click", function () { menuOpen ? closeMenu() : openMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuOpen) closeMenu(); });
  }
  function openMenu() {
    menuOpen = true;
    document.body.classList.add("menu-open");
    $("#navToggle").setAttribute("aria-expanded", "true");
    $("#navToggle").setAttribute("aria-label", "Tutup menu navigasi");
    $("#mobileMenu").setAttribute("aria-hidden", "false");
    if (menuTl) menuTl.timeScale(1).play();
    else { $("#mobileMenu").style.visibility = "visible"; $("#mobileMenu").style.opacity = "1"; }
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    document.body.classList.remove("menu-open");
    $("#navToggle").setAttribute("aria-expanded", "false");
    $("#navToggle").setAttribute("aria-label", "Buka menu navigasi");
    $("#mobileMenu").setAttribute("aria-hidden", "true");
    if (menuTl) menuTl.timeScale(1.5).reverse();
    else { $("#mobileMenu").style.opacity = "0"; $("#mobileMenu").style.visibility = "hidden"; }
  }

  /* --- Galeri: filter + lightbox ------------------------------------------ */
  function visibleGallery() {
    return galleryItems.filter(function (it) { return it.style.display !== "none"; });
  }
  function initGallery() {
    $("#galleryFilters").addEventListener("click", function (e) {
      var btn = e.target.closest(".gallery-filter"); if (!btn) return;
      $$(".gallery-filter").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
      var cat = btn.getAttribute("data-filter");
      $("#galleryGrid").classList.toggle("is-filtered", cat !== "Semua");
      galleryItems.forEach(function (it) {
        var show = cat === "Semua" || it.getAttribute("data-category") === cat;
        if (show) {
          it.style.display = "";
          if (animate) gsap.fromTo(it, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" });
          else it.style.opacity = "1";
        } else if (animate) {
          gsap.to(it, { opacity: 0, scale: 0.96, duration: 0.22, onComplete: function () { it.style.display = "none"; } });
        } else { it.style.display = "none"; }
      });
      if (animate) setTimeout(function () { window.ScrollTrigger.refresh(); }, 480);
    });

    galleryItems.forEach(function (it) {
      it.addEventListener("click", function () { openLightbox(it); });
    });
    $(".lightbox-prev").addEventListener("click", function () { stepLightbox(-1); });
    $(".lightbox-next").addEventListener("click", function () { stepLightbox(1); });
    $$("[data-lightbox-close]").forEach(function (el) { el.addEventListener("click", closeLightbox); });
    document.addEventListener("keydown", function (e) {
      if (!lightboxOpen) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  var lightboxOpen = false, lbList = [], lbIndex = 0, lbLastFocus = null;
  function openLightbox(item) {
    lbList = visibleGallery();
    lbIndex = lbList.indexOf(item);
    lbLastFocus = document.activeElement;
    lightboxOpen = true;
    document.body.classList.add("lightbox-open");
    var lb = $("#lightbox");
    lb.setAttribute("aria-hidden", "false");
    setLightboxContent();
    if (animate) {
      gsap.to(lb, { autoAlpha: 1, duration: 0.35, ease: "power2.out" });
      gsap.fromTo("#lightboxImg", { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" });
    } else { lb.style.visibility = "visible"; lb.style.opacity = "1"; }
    $(".lightbox-close").focus();
  }
  function setLightboxContent() {
    var it = lbList[lbIndex]; if (!it) return;
    var img = $("img", it);
    $("#lightboxImg").src = img.src;
    $("#lightboxImg").alt = img.alt;
    $("#lightboxTitle").textContent = $(".gallery-title", it).textContent + " — " + $(".gallery-cat", it).textContent;
    $("#lightboxCounter").textContent = (lbIndex + 1) + " / " + lbList.length;
  }
  function stepLightbox(dir) {
    if (!lbList.length) return;
    lbIndex = (lbIndex + dir + lbList.length) % lbList.length;
    if (animate) {
      gsap.to("#lightboxImg", { opacity: 0, scale: 0.97, duration: 0.16, onComplete: function () {
        setLightboxContent();
        gsap.to("#lightboxImg", { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" });
      } });
    } else setLightboxContent();
  }
  function closeLightbox() {
    lightboxOpen = false;
    document.body.classList.remove("lightbox-open");
    var lb = $("#lightbox");
    lb.setAttribute("aria-hidden", "true");
    if (animate) gsap.to(lb, { autoAlpha: 0, duration: 0.3, ease: "power2.in" });
    else { lb.style.opacity = "0"; lb.style.visibility = "hidden"; }
    if (lbLastFocus) lbLastFocus.focus();
  }

  /* --- Booking ------------------------------------------------------------ */
  function packageById(id) { return CFG.packages.filter(function (p) { return p.id === id; })[0]; }

  function updateSummary() {
    var p = packageById($("#fPackage").value);
    if (!p) {
      markSelected("");
      $("#summaryName").textContent = "Belum memilih paket";
      $("#summaryPrice").textContent = "—";
      $("#summaryFacilities").innerHTML = "";
      return;
    }
    markSelected(p.id);
    $("#summaryName").textContent = p.name;
    $("#summaryPrice").textContent = rupiah(p.price);
    $("#summaryFacilities").innerHTML = p.facilities.map(function (f) {
      return "<li>" + icon("check") + "<span>" + esc(f) + "</span></li>";
    }).join("");
    if (animate) gsap.fromTo(".booking-summary-price", { opacity: 0.35, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
  }

  function selectPackage(id, scroll) {
    $("#fPackage").value = id;
    updateSummary();
    if (scroll) {
      var wait = go("#booking");
      setTimeout(function () { $("#fName").focus({ preventScroll: true }); }, animate ? wait : 80);
      if (animate) gsap.fromTo("#bookingForm", { boxShadow: "0 0 0 0 rgba(185,146,86,0)" }, { boxShadow: "0 0 0 6px rgba(185,146,86,.18)", duration: 0.5, yoyo: true, repeat: 1, ease: "power2.inOut", delay: wait / 1000 * 0.85 });
    }
  }

  function setError(id, msg) {
    var field = $("#" + id);
    var err = $('[data-error-for="' + id + '"]');
    if (msg) { field.classList.add("is-invalid"); field.setAttribute("aria-invalid", "true"); if (err) err.textContent = msg; }
    else { field.classList.remove("is-invalid"); field.removeAttribute("aria-invalid"); if (err) err.textContent = ""; }
    return !msg;
  }

  function normalizePhone(v) {
    var d = v.replace(/[^\d]/g, "");
    if (d.indexOf("0") === 0) d = "62" + d.slice(1);
    else if (d.indexOf("8") === 0) d = "62" + d;
    return d;
  }

  function validate() {
    var ok = true;
    var name = $("#fName").value.trim();
    ok = setError("fName", name.length >= 2 ? "" : "Mohon isi nama lengkap Anda.") && ok;

    var phoneRaw = $("#fPhone").value.trim();
    var phone = normalizePhone(phoneRaw);
    ok = setError("fPhone", /^62\d{8,13}$/.test(phone) ? "" : "Masukkan nomor WhatsApp yang valid (contoh: 0812xxxxxxx).") && ok;

    ok = setError("fPackage", $("#fPackage").value ? "" : "Silakan pilih paket sewa.") && ok;

    var date = $("#fDate").value;
    var dateMsg = "";
    if (!date) dateMsg = "Pilih tanggal acara.";
    else if (date < todayISO()) dateMsg = "Tanggal acara tidak boleh di masa lalu.";
    ok = setError("fDate", dateMsg) && ok;

    ok = setError("fEvent", $("#fEvent").value ? "" : "Pilih jenis acara.") && ok;
    return ok;
  }

  function buildMessage() {
    var p = packageById($("#fPackage").value);
    var notes = $("#fNotes").value.trim() || "-";
    return (
      "Halo " + CFG.business.name + ", saya ingin melakukan pemesanan sewa gedung.\n\n" +
      "Nama: " + $("#fName").value.trim() + "\n" +
      "Nomor WhatsApp: " + $("#fPhone").value.trim() + "\n" +
      "Paket: " + p.name + "\n" +
      "Harga: " + rupiah(p.price) + "\n" +
      "Tanggal Acara: " + tanggalIndo($("#fDate").value) + "\n" +
      "Jenis Acara: " + $("#fEvent").value + "\n" +
      "Catatan: " + notes + "\n\n" +
      "Mohon informasi lebih lanjut mengenai ketersediaan gedung dan prosedur pemesanan.\n\n" +
      "Terima kasih."
    );
  }

  function initBooking() {
    renderFormOptions();
    updateSummary();
    $("#fPackage").addEventListener("change", updateSummary);

    $("#packageGrid").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-package-id]"); if (!btn) return;
      selectPackage(btn.getAttribute("data-package-id"), true);
    });

    ["fName", "fPhone", "fPackage", "fDate", "fEvent"].forEach(function (id) {
      $("#" + id).addEventListener("input", function () { setError(id, ""); });
      $("#" + id).addEventListener("change", function () { setError(id, ""); });
    });

    $("#bookingForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var status = $("#formStatus");
      status.textContent = "";
      if (!validate()) {
        if (animate) gsap.fromTo("#bookingForm", { x: 0 }, { x: 8, duration: 0.07, repeat: 5, yoyo: true, ease: "power1.inOut", onComplete: function () { gsap.set("#bookingForm", { x: 0 }); } });
        var firstInvalid = $(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      var planeIcon = $(".booking-submit .icon");
      if (animate && planeIcon) {
        gsap.timeline()
          .to(planeIcon, { x: 30, y: -16, opacity: 0, duration: 0.32, ease: "power2.in" })
          .set(planeIcon, { x: -30, y: 16 })
          .to(planeIcon, { x: 0, y: 0, opacity: 1, duration: 0.5, ease: "back.out(2)" });
      }
      var url = CFG.business.whatsappUrl + "?text=" + encodeURIComponent(buildMessage());
      var opened = window.open(url, "_blank", "noopener");
      status.innerHTML = opened
        ? "WhatsApp terbuka di tab baru. Jika tidak, <a href='" + url + "' target='_blank' rel='noopener'>klik tautan ini</a>. Konfirmasi ketersediaan dilakukan oleh pengelola."
        : "Popup diblokir. <a href='" + url + "' target='_blank' rel='noopener'>Klik di sini untuk membuka WhatsApp</a>. Konfirmasi ketersediaan dilakukan oleh pengelola.";
      if (animate) gsap.fromTo(status, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4 });
    });
  }

  /* --- Init --------------------------------------------------------------- */
  function init() {
    bindConfig();
    renderFacilities();
    renderPackages();
    renderGallery();
    initBooking();
    initIntro();
    initScroll();
    initNav();
    initMenu();
    initGallery();
    initSkeletons();
    initInteractions();

    reducedQuery.addEventListener?.("change", function () { location.reload(); });
    window.addEventListener("pagehide", function () {
      if (hasGsap && window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
