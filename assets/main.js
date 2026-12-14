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


  // Estado de la playa en vivo (Open-Meteo, sin clave). Si falla, el bloque queda oculto
  var beach = document.querySelector("[data-beach]");
  if (beach && window.fetch) {
    var LAT = -38.58, LON = -58.72; // Costa de Necochea
    var SKY = { 0: "Despejado", 1: "Mayormente despejado", 2: "Parcialmente nublado", 3: "Nublado", 45: "Niebla", 48: "Niebla", 51: "Llovizna", 53: "Llovizna", 55: "Llovizna", 61: "Lluvia", 63: "Lluvia", 65: "Lluvia fuerte", 80: "Chaparrones", 81: "Chaparrones", 82: "Chaparrones fuertes", 95: "Tormenta", 96: "Tormenta", 99: "Tormenta" };
    var DIRS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
    function set(k, v) { var el = beach.querySelector('[data-b="' + k + '"]'); if (el) el.textContent = v; }
    var w = fetch("https://api.open-meteo.com/v1/forecast?latitude=" + LAT + "&longitude=" + LON +
      "&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m&timezone=America%2FArgentina%2FBuenos_Aires")
      .then(function (r) { return r.json(); });
    var m = fetch("https://marine-api.open-meteo.com/v1/marine?latitude=" + LAT + "&longitude=" + LON +
      "&current=wave_height,sea_surface_temperature&timezone=America%2FArgentina%2FBuenos_Aires")
      .then(function (r) { return r.json(); }).catch(function () { return null; });
    Promise.all([w, m]).then(function (res) {
      var c = res[0] && res[0].current;
      if (!c) return;
      set("temp", Math.round(c.temperature_2m) + "°");
      set("sky", SKY[c.weather_code] || "—");
      set("wind", Math.round(c.wind_speed_10m) + " km/h " + DIRS[Math.round(c.wind_direction_10m / 45) % 8]);
      var mc = res[1] && res[1].current;
      if (mc && mc.sea_surface_temperature != null) set("sea", Math.round(mc.sea_surface_temperature) + "°");
      if (mc && mc.wave_height != null) set("waves", mc.wave_height.toFixed(1).replace(".", ",") + " m");
      beach.hidden = false;
    }).catch(function () {});
  }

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


  // Hero: logo por encima de la línea del horizonte y frase por debajo
  var heroImg = document.querySelector(".hero .ph img");
  var HORIZON = 0.477, POS_Y = 0.55; // altura del horizonte en la foto y object-position vertical
  function placeHorizon() {
    if (!hero || !heroImg || !heroImg.naturalWidth) return;
    var w = hero.clientWidth, h = hero.clientHeight;
    var s = Math.max(w / heroImg.naturalWidth, h / heroImg.naturalHeight);
    var dh = heroImg.naturalHeight * s;
    hero.style.setProperty("--hz", ((h - dh) * POS_Y + HORIZON * dh) + "px");
  }
  if (heroImg) {
    if (heroImg.complete) placeHorizon(); else heroImg.addEventListener("load", placeHorizon);
    window.addEventListener("resize", placeHorizon);
  }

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


  // Secciones internas: se muestran en el sitio completo
  var toast = document.querySelector(".toast"), tt;
  document.querySelectorAll("[data-page]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (drawer.classList.contains("open")) { drawer.classList.remove("open"); document.body.style.overflow = ""; }
      toast.textContent = "Sección disponible en el sitio completo";
      toast.classList.add("show");
      clearTimeout(tt);
      tt = setTimeout(function () { toast.classList.remove("show"); }, 2600);
    });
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


  // Actividades en el celular: flechas que aparecen y se van al deslizar
  var actsWrap = document.querySelector(".acts-wrap");
  if (actsWrap) {
    var acts = actsWrap.querySelector(".acts");
    actsWrap.classList.add("at-start");
    var showArrows = function () {
      if (actsWrap.classList.contains("ready")) return;
      setTimeout(function () { actsWrap.classList.add("ready"); }, 1300); // después de la ola
    };
    if ("IntersectionObserver" in window) {
      var aio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { showArrows(); aio.disconnect(); } }, { threshold: 0.5 });
      aio.observe(acts);
    } else { showArrows(); }
    var startX = acts.scrollLeft;
    acts.addEventListener("scroll", function () {
      actsWrap.classList.toggle("at-start", acts.scrollLeft < 8);
      if (Math.abs(acts.scrollLeft - startX) > 24) actsWrap.classList.add("swiped");
    }, { passive: true });
    actsWrap.querySelectorAll("[data-acts]").forEach(function (b) {
      b.addEventListener("click", function () {
        var card = acts.querySelector(".act");
        acts.scrollBy({ left: (+b.dataset.acts) * (card ? card.offsetWidth + 16 : 280), behavior: "smooth" });
      });
    });
  }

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
    document.querySelectorAll(".reveal,.stagger").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal,.stagger").forEach(function (el) { el.classList.add("in"); });
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
