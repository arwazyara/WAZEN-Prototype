(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = !!window.gsap;

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- الوضع الداكن / الفاتح ---------- */
  var themeBtn = document.getElementById("theme");
  function currentTheme() {
    return root.dataset.theme ||
      (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  }
  function setTheme(t) {
    root.dataset.theme = t;
    store("wazen-theme", t);
    if (themeBtn) themeBtn.textContent = (t === "dark") ? "☀" : "🌙";
  }
  var savedTheme = load("wazen-theme");
  if (savedTheme) root.dataset.theme = savedTheme;
  if (themeBtn) {
    themeBtn.textContent = currentTheme() === "dark" ? "☀" : "🌙";
    themeBtn.onclick = function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    };
  }

  /* ---------- مكتبات الحركة ---------- */
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  if (hasGsap && !reduce && window.Lenis) {
    var lenis = new Lenis({ duration: 1.1 });
    if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('nav a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        lenis.scrollTo(a.getAttribute("href"), { offset: -60 });
      });
    });
  }

  /* ---------- عنوان Blur Text ---------- */
  var title = document.getElementById("title");
  function blurIn() {
    if (!title) return;
    var txt = title.dataset[root.lang === "en" ? "en" : "ar"];
    title.textContent = "";
    txt.split(" ").forEach(function (w, i, a) {
      var s = document.createElement("span");
      s.className = "w"; s.textContent = w; title.appendChild(s);
      if (i < a.length - 1) title.appendChild(document.createTextNode(" "));
    });
    if (hasGsap && !reduce) {
      gsap.from(title.querySelectorAll(".w"), {
        filter: "blur(12px)", opacity: 0, y: -18,
        duration: 0.9, ease: "power2.out", stagger: 0.12
      });
    }
  }

  /* ---------- اللغة (بتنحفظ بين الصفحات) ---------- */
  var langBtn = document.getElementById("lang");
  function setLang(lang, rebuild) {
    var en = lang === "en";
    root.lang = en ? "en" : "ar";
    root.dir = en ? "ltr" : "rtl";
    if (langBtn) langBtn.textContent = en ? "العربية" : "English";
    document.querySelectorAll("[data-ar]").forEach(function (el) {
      if (el !== title) el.textContent = el.dataset[en ? "en" : "ar"];
    });
    document.querySelectorAll("[data-ph-ar]").forEach(function (el) {
      el.placeholder = el.dataset[en ? "phEn" : "phAr"] || "";
    });
    store("wazen-lang", lang);
    if (rebuild) {
      blurIn();
      if (hasGsap && window.ScrollTrigger) ScrollTrigger.refresh();
    }
  }
  if (load("wazen-lang") === "en") setLang("en", false);
  if (langBtn) langBtn.onclick = function () {
    setLang(root.lang === "en" ? "ar" : "en", true);
  };
  blurIn();

  /* ---------- ظهور الأقسام بنعومة ---------- */
  if (hasGsap && !reduce) {
    gsap.utils.toArray(".reveal").forEach(function (el) {
      gsap.from(el, {
        y: 28, opacity: 0, duration: 0.9, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });
  }

  /* ---------- الأرقام تعدّ لحالها ---------- */
  document.querySelectorAll(".num").forEach(function (el) {
    var to = +el.dataset.to;
    if (!hasGsap || reduce) { el.textContent = to; return; }
    var o = { v: 0 }; el.textContent = 0;
    gsap.to(o, {
      v: to, duration: 1.8, ease: "power1.out",
      onUpdate: function () { el.textContent = Math.round(o.v); },
      scrollTrigger: { trigger: el, start: "top 92%", once: true }
    });
  });

  /* ---------- ديمو السلايدرز ---------- */
  var ranges = document.querySelectorAll(".demo input");
  var bars = document.querySelectorAll(".demo .bars i");
  function demo() {
    var total = 0;
    ranges.forEach(function (r, i) {
      var v = +r.value; total += v;
      r.parentNode.querySelector("output").textContent = v;
      if (bars[i]) bars[i].style.height = (v / 1500 * 100) + "%";
    });
    document.getElementById("tot").textContent = total;
    document.getElementById("fc").textContent = Math.round(total * 1.05); /* تقدير للعرض فقط */
  }
  if (ranges.length) {
    ranges.forEach(function (r) { r.addEventListener("input", demo); });
    demo();
  }
})();