/* Invitación XV — Sara Camila Zaragoza Hernández
   1. Sobre que se abre al tocar (arranca la música).
   2. Botón de música (silenciar / activar).
   3. Secciones que aparecen al bajar.
   4. Carrusel de fotos con desvanecido.
   5. Visor de fotos a pantalla completa.
   6. Cuenta regresiva al evento.
   7. Confirmar por WhatsApp con el nombre del invitado. */
(function () {
  "use strict";

  var sobre = document.getElementById("sobre");
  var invitacion = document.getElementById("invitacion");
  var musica = document.getElementById("musica");
  var btnMusica = document.getElementById("btn-musica");
  var visor = document.getElementById("visor");
  var visorImg = document.getElementById("visor-img");
  var visorCerrar = document.getElementById("visor-cerrar");

  /* ---------- 1. Abrir el sobre ---------- */
  function abrirSobre() {
    if (sobre.classList.contains("abierto")) return;
    sobre.classList.add("abierto");
    invitacion.hidden = false;
    // La música arranca con el toque (el navegador lo permite
    // porque es un gesto del usuario). Si falla, no pasa nada.
    musica.volume = 0.55;
    var intento = musica.play();
    if (intento && intento.catch) intento.catch(function () {});
    btnMusica.classList.remove("apagado");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }
  sobre.addEventListener("click", abrirSobre);
  sobre.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirSobre(); }
  });

  /* ---------- 2. Botón de música ---------- */
  btnMusica.addEventListener("click", function () {
    if (musica.paused) {
      musica.play();
      btnMusica.classList.remove("apagado");
    } else {
      musica.pause();
      btnMusica.classList.add("apagado");
    }
  });

  /* ---------- Carrusel automático del encabezado ---------- */
  var heroFotos = Array.prototype.slice.call(document.querySelectorAll(".hero-foto"));
  var heroIndice = 0;
  setInterval(function () {
    heroFotos[heroIndice].classList.remove("activa");
    heroIndice = (heroIndice + 1) % heroFotos.length;
    heroFotos[heroIndice].classList.add("activa");
  }, 4500);

  /* ---------- 3. Secciones que aparecen al bajar ---------- */
  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visible");
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach(function (el) {
    observador.observe(el);
  });

  /* ---------- 4. Carrusel con desvanecido ---------- */
  var fotos = Array.prototype.slice.call(document.querySelectorAll(".carrusel-foto"));
  var puntosBox = document.getElementById("carrusel-puntos");
  var numEl = document.getElementById("carrusel-num");
  var indice = 0, temporizador = null;

  fotos.forEach(function (_, i) {
    var punto = document.createElement("button");
    punto.setAttribute("aria-label", "Ir a la foto " + (i + 1));
    if (i === 0) punto.classList.add("activo");
    punto.addEventListener("click", function () { mostrar(i); reiniciar(); });
    puntosBox.appendChild(punto);
  });
  var puntos = Array.prototype.slice.call(puntosBox.children);

  function mostrar(i) {
    indice = (i + fotos.length) % fotos.length;
    fotos.forEach(function (f, j) { f.classList.toggle("activa", j === indice); });
    puntos.forEach(function (p, j) { p.classList.toggle("activo", j === indice); });
    numEl.textContent = indice + 1;
  }
  function siguiente() { mostrar(indice + 1); }
  function reiniciar() {
    clearInterval(temporizador);
    temporizador = setInterval(siguiente, 4000);
  }
  document.querySelector(".carrusel-ant").addEventListener("click", function () { mostrar(indice - 1); reiniciar(); });
  document.querySelector(".carrusel-sig").addEventListener("click", function () { mostrar(indice + 1); reiniciar(); });

  /* Pausa al tocar y cambio al deslizar */
  var carrusel = document.getElementById("carrusel");
  var inicioX = null;
  carrusel.addEventListener("touchstart", function (e) { inicioX = e.touches[0].clientX; clearInterval(temporizador); }, { passive: true });
  carrusel.addEventListener("touchend", function (e) {
    if (inicioX === null) return;
    var dx = e.changedTouches[0].clientX - inicioX;
    if (Math.abs(dx) > 40) { mostrar(indice + (dx < 0 ? 1 : -1)); }
    inicioX = null; reiniciar();
  }, { passive: true });
  reiniciar();

  /* ---------- 5. Visor de fotos ---------- */
  document.querySelectorAll(".carrusel-foto").forEach(function (foto) {
    foto.addEventListener("click", function () {
      visorImg.src = foto.src;
      visorImg.alt = foto.alt;
      visor.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });

  function cerrarVisor() {
    visor.hidden = true;
    visorImg.src = "";
    document.body.style.overflow = "";
  }
  visorCerrar.addEventListener("click", cerrarVisor);
  visor.addEventListener("click", function (e) {
    if (e.target === visor) cerrarVisor();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !visor.hidden) cerrarVisor();
  });

  /* ---------- 6. Cuenta regresiva al evento ---------- */
  var metaEvento = new Date("2026-12-13T20:00:00-06:00").getTime();
  var cuentaBox = document.getElementById("cuenta");
  var elDias = document.getElementById("cuenta-dias");
  var elHoras = document.getElementById("cuenta-horas");
  var elMin = document.getElementById("cuenta-min");
  var elSeg = document.getElementById("cuenta-seg");
  function dos(n) { return (n < 10 ? "0" : "") + n; }
  function ponerNum(el, v) {
    v = String(v);
    if (el.textContent !== v) {
      el.textContent = v;
      el.classList.remove("cambio");
      void el.offsetWidth;
      el.classList.add("cambio");
    }
  }
  function actualizarCuenta() {
    var diff = metaEvento - Date.now();
    if (diff <= 0) {
      cuentaBox.innerHTML = '<p class="cuenta-hoy">¡Hoy es el gran día!</p>';
      return;
    }
    ponerNum(elDias, Math.floor(diff / 86400000));
    ponerNum(elHoras, dos(Math.floor(diff / 3600000) % 24));
    ponerNum(elMin, dos(Math.floor(diff / 60000) % 60));
    ponerNum(elSeg, dos(Math.floor(diff / 1000) % 60));
  }
  actualizarCuenta();
  setInterval(actualizarCuenta, 1000);

  /* ---------- 7. Confirmar por WhatsApp con nombre ---------- */
  var inputNombre = document.getElementById("confirmar-nombre");
  var btnConfirmar = document.getElementById("confirmar-btn");
  var avisoConfirmar = document.getElementById("confirmar-aviso");
  btnConfirmar.addEventListener("click", function () {
    var nombre = inputNombre.value.trim();
    if (!nombre) {
      avisoConfirmar.hidden = false;
      inputNombre.focus();
      return;
    }
    avisoConfirmar.hidden = true;
    var texto = "Hola, soy " + nombre + " y confirmo mi asistencia a los XV años de Sara Camila.";
    window.open("https://wa.me/523333087900?text=" + encodeURIComponent(texto), "_blank");
  });
  inputNombre.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); btnConfirmar.click(); }
  });

  /* ---------- 8. Mariposas azules y brillitos ---------- */
  (function () {
    var capa = document.getElementById("capa-efectos");
    if (!capa) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function svgMariposa(n) {
      var id = "alaAzul" + n;
      return '<svg width="64" height="48" viewBox="0 0 120 90" aria-hidden="true">'
        + '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">'
        + '<stop offset="0" stop-color="#8fd4ff"/><stop offset=".45" stop-color="#2f9bff"/>'
        + '<stop offset="1" stop-color="#0b4fd6"/></linearGradient></defs>'
        + '<g class="ala-izq">'
        + '<path d="M58 44 C 44 8, 14 2, 8 22 C 3 40, 26 52, 56 50 Z" fill="url(#' + id + ')" stroke="#0a1e4a" stroke-width="2.5"/>'
        + '<path d="M56 50 C 40 56, 18 62, 16 74 C 14 86, 34 88, 56 56 Z" fill="url(#' + id + ')" stroke="#0a1e4a" stroke-width="2.5"/>'
        + '<circle cx="20" cy="26" r="3" fill="#fff" opacity=".9"/><circle cx="30" cy="18" r="2.4" fill="#fff" opacity=".9"/>'
        + '</g>'
        + '<g class="ala-der">'
        + '<path d="M62 44 C 76 8, 106 2, 112 22 C 117 40, 94 52, 64 50 Z" fill="url(#' + id + ')" stroke="#0a1e4a" stroke-width="2.5"/>'
        + '<path d="M64 50 C 80 56, 102 62, 104 74 C 106 86, 86 88, 64 56 Z" fill="url(#' + id + ')" stroke="#0a1e4a" stroke-width="2.5"/>'
        + '<circle cx="100" cy="26" r="3" fill="#fff" opacity=".9"/><circle cx="90" cy="18" r="2.4" fill="#fff" opacity=".9"/>'
        + '</g>'
        + '<ellipse cx="60" cy="48" rx="3.4" ry="15" fill="#12203a"/>'
        + '<path d="M58 34 C 54 24, 48 20, 44 16" fill="none" stroke="#12203a" stroke-width="1.6" stroke-linecap="round"/>'
        + '<path d="M62 34 C 66 24, 72 20, 76 16" fill="none" stroke="#12203a" stroke-width="1.6" stroke-linecap="round"/>'
        + '<circle cx="44" cy="15" r="2" fill="#12203a"/><circle cx="76" cy="15" r="2" fill="#12203a"/>'
        + '</svg>';
    }

    var i, m, bal, svg;
    for (i = 0; i < 5; i++) {
      m = document.createElement("div");
      m.className = "mariposa" + (i % 2 ? " rev" : "");
      var dur = 16 + Math.random() * 14;
      m.style.top = (4 + Math.random() * 78).toFixed(1) + "%";
      m.style.animationDuration = dur.toFixed(1) + "s";
      m.style.animationDelay = (-Math.random() * dur).toFixed(1) + "s";
      bal = document.createElement("span");
      bal.className = "balanceo";
      bal.style.animationDuration = (1.6 + Math.random() * 1.4).toFixed(2) + "s";
      bal.innerHTML = svgMariposa(i);
      svg = bal.querySelector("svg");
      var tam = Math.round(44 + Math.random() * 28);
      svg.setAttribute("width", tam);
      svg.setAttribute("height", Math.round(tam * 0.75));
      var aleteo = (0.35 + Math.random() * 0.25).toFixed(2) + "s";
      svg.querySelector(".ala-izq").style.animationDuration = aleteo;
      svg.querySelector(".ala-der").style.animationDuration = aleteo;
      m.appendChild(bal);
      capa.appendChild(m);
    }

    var colores = ["#ffd76a", "#ffffff", "#bfe3ff", "#ffe9a8"];
    for (var j = 0; j < 26; j++) {
      var b = document.createElement("span");
      b.className = "brillito";
      b.textContent = "✦";
      b.style.left = (Math.random() * 96).toFixed(1) + "%";
      b.style.top = (Math.random() * 96).toFixed(1) + "%";
      b.style.fontSize = (8 + Math.random() * 10).toFixed(0) + "px";
      b.style.color = colores[j % colores.length];
      b.style.animationDuration = (1.8 + Math.random() * 2.6).toFixed(2) + "s";
      b.style.animationDelay = (-Math.random() * 4).toFixed(2) + "s";
      capa.appendChild(b);
    }
  })();
})();
