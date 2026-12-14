/* Via Mare · demo */
(function () {
  // Número de WhatsApp en formato internacional (A CONFIRMAR con el balneario)
  var WA = "5492262222950";
  var DEFAULT_MSG = "Hola, quería hacer una consulta sobre Via Mare.";

  function waLink(msg) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg || DEFAULT_MSG);
  }

  // Enlaces de WhatsApp con mensaje armado según el botón
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    el.setAttribute("href", waLink(el.getAttribute("data-wa")));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  // Fotos: si falta el archivo, queda el degradé de respaldo
  document.querySelectorAll(".ph img").forEach(function (img) {
    function fail() { img.classList.add("missing"); img.parentElement.classList.add("empty"); }
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
  });

  // Header sólido al hacer scroll y barra móvil
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".mobile-bar");
  var hero = document.querySelector(".hero");
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("solid", y > 40);
    if (bar && hero) bar.classList.toggle("show", y > hero.offsetHeight * 0.6);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Menú móvil
  var drawer = document.querySelector(".drawer");
  document.querySelectorAll("[data-menu]").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      document.body.style.overflow = open ? "hidden" : "";
    });
  });
  drawer.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { drawer.classList.remove("open"); document.body.style.overflow = ""; });
  });

  // Pestañas
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var n = tabs[(i + d + tabs.length) % tabs.length];
      select(n); n.focus();
    });
  });

  // Barra de reserva: arma el mensaje de WhatsApp
  var form = document.querySelector(".book");
  if (form) {
    var out = form.querySelector("output");
    form.querySelectorAll("[data-d]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = Math.min(12, Math.max(1, +out.value + +b.dataset.d));
        out.value = v; out.textContent = v;
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var unit = form.querySelector("#b-unit").value;
      var period = form.querySelector("#b-period").value;
      var n = out.textContent;
      var msg = "Hola, quería consultar disponibilidad y tarifa de una " + unit.toLowerCase() +
        " en Via Mare para " + period.toLowerCase() + ", para " + n + (n === "1" ? " persona." : " personas.");
      window.open(waLink(msg), "_blank", "noopener");
    });
  }

  // Animación de entrada
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
