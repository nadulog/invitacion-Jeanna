const EVENT_START = new Date("2026-12-30T20:00:00-03:00");
// Solo se informa la hora de inicio; el fin se usa únicamente para el archivo de calendario.
const EVENT_END = new Date("2026-12-31T02:00:00-03:00");
const MAP_URL = "https://maps.app.goo.gl/xWkTWzoB8GGzjirx9?g_st=aw";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Piezas que todavía no están en assets/: la sección se oculta para que no quede
   una imagen rota mientras se arma la invitación. */
document.querySelectorAll(".panel img.piece").forEach((img) => {
  const hidePanel = () => {
    img.closest(".panel").hidden = true;
    if (img.closest(".panel--date")) document.querySelector("#dateGate")?.remove();
  };
  if (img.complete && img.naturalWidth === 0 && img.getAttribute("loading") !== "lazy") hidePanel();
  img.addEventListener("error", hidePanel, { once: true });
});

/* Nombres de invitados: la letra se achica sola hasta que todos los nombres entran
   en el recuadro de la película (con nombres cortos queda grande). */
const guestName = document.querySelector("#nombres-invitados");

function fitGuestName() {
  if (!guestName || !guestName.textContent.trim()) return;
  const stageWidth = guestName.parentElement.clientWidth;
  if (!stageWidth) return;
  const min = stageWidth * 0.045;
  let size = stageWidth * 0.13;
  guestName.style.fontSize = `${size}px`;
  while (
    size > min &&
    (guestName.scrollHeight > guestName.clientHeight + 1 || guestName.scrollWidth > guestName.clientWidth + 1)
  ) {
    size *= 0.94;
    guestName.style.fontSize = `${size}px`;
  }
}

if (guestName) {
  new MutationObserver(fitGuestName).observe(guestName, { childList: true, characterData: true, subtree: true });
  window.addEventListener("resize", fitGuestName);
  document.fonts?.ready.then(fitGuestName);
}

/* Cuenta regresiva. */
const countdownFields = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
};

function updateCountdown() {
  const remaining = Math.max(0, EVENT_START.getTime() - Date.now());
  const totalSeconds = Math.floor(remaining / 1000);

  countdownFields.days.textContent = String(Math.floor(totalSeconds / 86400)).padStart(2, "0");
  countdownFields.hours.textContent = String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, "0");
  countdownFields.minutes.textContent = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  countdownFields.seconds.textContent = String(totalSeconds % 60).padStart(2, "0");

  // El diafragma de los segundos "dispara": gira un paso con rebote en cada segundo.
  irisTicks += 1;
  if (irisSeconds) irisSeconds.style.transform = `rotate(${irisTicks * 20}deg)`;
}

const irisSeconds = reducedMotion ? null : document.querySelector("#irisSeconds");
let irisTicks = 0;
updateCountdown();
window.setInterval(updateCountdown, 1000);

/* Efectos: cada sección anima solo mientras está en pantalla (.is-in). Al volver a
   entrar a "Cómo llegar", el punto arranca de nuevo desde el inicio de la ruta. */
const mapRide = document.querySelector("#mapRide");

const fxObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const wasIn = entry.target.classList.contains("is-in");
      entry.target.classList.toggle("is-in", entry.isIntersecting);
      if (entry.isIntersecting && !wasIn && entry.target.contains(mapRide) && mapRide.setCurrentTime) {
        mapRide.setCurrentTime(0);
      }
    });
  },
  { threshold: 0.25 },
);
document.querySelectorAll(".panel").forEach((panel) => fxObserver.observe(panel));

if (mapRide && reducedMotion && mapRide.pauseAnimations) mapRide.pauseAnimations();

/* Ecualizador de la pieza de música: un recorte por barra [x, y, ancho, alto, centro %]
   en coordenadas de la pieza (940 × 1672). Cada barra crece hacia arriba desde su base con su
   propio ritmo, como un ecualizador real (generado con _fuentes-piezas/barras.ps1). */
const EQ_BARS = [[34,552,18,54,70.4],[48,543,18,66,75.8],[67,532,18,86,81.4],[86,513,18,118,86.4],[108,521,18,78,79.5],[131,503,18,109,85.3],[152,482,18,160,90],[176,505,18,97,83.5],[198,498,18,90,82.2],[222,483,18,129,87.6],[245,447,18,186,91.4],[270,417,18,224,92.9],[294,447,18,173,90.8],[320,478,18,108,85.2],[344,493,18,80,80],[370,473,18,124,87.1],[396,433,18,170,90.6],[422,396,18,231,93.1],[448,365,18,277,94.2],[474,332,18,310,94.8],[498,376,18,256,93.8],[524,418,18,200,92],[548,447,18,145,89],[574,481,18,90,82.2],[598,493,18,71,77.5],[621,470,18,134,88.1],[644,453,18,170,90.6],[665,482,18,110,85.5],[688,505,18,72,77.8],[710,506,18,81,80.2],[731,490,18,122,86.9],[751,468,18,174,90.8],[771,493,18,126,87.3],[791,518,18,86,81.4],[812,532,18,74,78.4],[832,520,18,96,83.3],[849,535,18,67,76.1],[867,545,18,62,74.2]];
const eqBars = document.querySelector("#eqBars");

if (eqBars && !reducedMotion) {
  EQ_BARS.forEach(([x, y, w, h, origin], index) => {
    const bar = document.createElement("img");
    bar.src = `assets/fx/eq/barra-${index + 1}.png`;
    bar.alt = "";
    bar.loading = "lazy";
    bar.className = "fx-eq__bar";
    // Las barras cortas saltan más que las altas, para que el ecualizador se vea vivo.
    const peak = h < 110 ? 1.45 + Math.random() * 0.35 : h < 180 ? 1.22 + Math.random() * 0.2 : 1.08 + Math.random() * 0.12;
    bar.style.cssText = `left:${(x / 940) * 100}%;top:${(y / 1672) * 100}%;width:${(w / 940) * 100}%;height:${(h / 1672) * 100}%;transform-origin:50% ${origin}%;--peak:${peak.toFixed(2)};--dur:${(0.38 + Math.random() * 0.42).toFixed(2)}s;--delay:-${(Math.random() * 0.8).toFixed(2)}s`;
    eqBars.append(bar);
  });
}

/* Agregar al calendario (.ics). */
function toIcsDate(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function downloadCalendarEvent() {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jeanna//Invitacion XV//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:xv-jeanna-20261230@bloomdate",
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(EVENT_START)}`,
    `DTEND:${toIcsDate(EVENT_END)}`,
    "SUMMARY:XV de Jeanna",
    "LOCATION:La Cueva de los Amigos",
    `DESCRIPTION:Celebramos los XV años de Jeanna. Se reserva el color azul celeste. Ubicación: ${MAP_URL}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const file = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "xv-jeanna.ics";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

document.querySelector("#calendarButton")?.addEventListener("click", downloadCalendarEvent);

function syncModalState() {
  document.body.classList.toggle("modal-open", Boolean(document.querySelector("dialog[open]")));
}

/* Sonido de obturador sintetizado (no necesita archivo): dos "clacks" cortos. */
let shutterContext = null;

function playShutter() {
  if (reducedMotion) return;
  try {
    shutterContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const ctx = shutterContext;
    const now = ctx.currentTime;
    [0, 0.075].forEach((offset, index) => {
      const length = Math.floor(ctx.sampleRate * 0.05);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = index ? 2600 : 1700;
      filter.Q.value = 0.9;
      const gain = ctx.createGain();
      gain.gain.value = 0.55;
      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start(now + offset);
    });
  } catch {
    // Sin audio disponible: la animación sigue igual.
  }
}

/* Fecha "por revelar": al llegar a la fecha se abre el cuarto oscuro a pantalla
   completa y hay que pasar el dedo para revelar la foto con la fecha. */
const dateSection = document.querySelector(".panel--date");
const dateGate = document.querySelector("#dateGate");
const revealCanvas = document.querySelector("#revealCanvas");
const revealContext = revealCanvas.getContext("2d");
const magicTrail = document.querySelector("#magicTrail");
const dateRevealStorageKey = "jeanna-date-revealed-v1";
let invitationEntered = false;
let gateOpen = false;
let revealComplete = false;
let revealDrawing = false;
let revealDistance = 0;
let revealLastPoint = null;

try {
  revealComplete = sessionStorage.getItem(dateRevealStorageKey) === "true";
} catch {
  revealComplete = false;
}

function sizeRevealCanvas() {
  if (!gateOpen || revealComplete || revealDistance > 0) return;
  const rect = revealCanvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = rect.width;
  const h = rect.height;
  revealCanvas.width = Math.round(w * ratio);
  revealCanvas.height = Math.round(h * ratio);
  revealContext.setTransform(ratio, 0, 0, ratio, 0, 0);

  // Cuarto oscuro: vino profundo con la luz roja de seguridad arriba.
  const base = revealContext.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, "#4a2329");
  base.addColorStop(0.55, "#33181d");
  base.addColorStop(1, "#24110f");
  revealContext.fillStyle = base;
  revealContext.fillRect(0, 0, w, h);

  const glow = revealContext.createRadialGradient(w / 2, h * 0.18, 0, w / 2, h * 0.18, h * 0.7);
  glow.addColorStop(0, "rgba(232, 92, 104, 0.55)");
  glow.addColorStop(0.45, "rgba(190, 70, 84, 0.18)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  revealContext.fillStyle = glow;
  revealContext.fillRect(0, 0, w, h);

  // Tiras de película en los costados, con sus perforaciones.
  const strip = Math.max(22, w * 0.07);
  revealContext.fillStyle = "rgba(15, 6, 7, 0.75)";
  revealContext.fillRect(0, 0, strip, h);
  revealContext.fillRect(w - strip, 0, strip, h);
  revealContext.fillStyle = "rgba(246, 203, 187, 0.28)";
  const hole = strip * 0.42;
  for (let y = hole; y < h; y += hole * 2.1) {
    [strip / 2, w - strip / 2].forEach((x) => {
      revealContext.beginPath();
      revealContext.roundRect(x - hole / 2, y, hole, hole * 1.25, 2);
      revealContext.fill();
    });
  }

  // Grano de película.
  for (let i = 0; i < 900; i += 1) {
    revealContext.fillStyle = Math.random() < 0.5
      ? `rgba(255, 220, 214, ${Math.random() * 0.12})`
      : `rgba(0, 0, 0, ${Math.random() * 0.25})`;
    revealContext.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
  }
}

function openDateGate() {
  if (gateOpen || revealComplete || !dateGate.isConnected) return;
  gateOpen = true;
  dateGate.hidden = false;
  document.documentElement.classList.add("reveal-locked");
  sizeRevealCanvas();
  requestAnimationFrame(() => requestAnimationFrame(() => dateGate.classList.add("is-visible")));
}

function revealPoint(event) {
  const rect = revealCanvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function sparkleTrail(at) {
  for (let i = 0; i < 3; i += 1) {
    const star = document.createElement("span");
    star.className = "trail-star";
    star.style.left = `${at.x + (Math.random() - 0.5) * 34}px`;
    star.style.top = `${at.y + (Math.random() - 0.5) * 34}px`;
    magicTrail.append(star);
    window.setTimeout(() => star.remove(), 900);
  }
}

function finishDateReveal() {
  if (revealComplete) return;
  revealComplete = true;
  revealDrawing = false;
  dateGate.classList.add("is-revealed");
  playShutter();

  try {
    sessionStorage.setItem(dateRevealStorageKey, "true");
  } catch {
    // Funciona igual aunque el almacenamiento esté bloqueado.
  }

  window.setTimeout(() => {
    dateSection.scrollIntoView({ block: "start" });
    document.documentElement.classList.remove("reveal-locked");
    dateGate.classList.add("is-leaving");
    window.setTimeout(() => dateGate.remove(), reducedMotion ? 0 : 700);
  }, reducedMotion ? 200 : 1300);
}

revealCanvas.addEventListener("pointerdown", (event) => {
  revealDrawing = true;
  revealCanvas.setPointerCapture(event.pointerId);
  revealLastPoint = revealPoint(event);
  dateGate.classList.add("is-scratching");
});

revealCanvas.addEventListener("pointermove", (event) => {
  if (!revealDrawing || revealComplete) return;
  const next = revealPoint(event);
  revealDistance += Math.hypot(next.x - revealLastPoint.x, next.y - revealLastPoint.y);
  revealContext.globalCompositeOperation = "destination-out";
  revealContext.lineWidth = Math.max(58, revealCanvas.clientWidth * 0.16);
  revealContext.lineCap = "round";
  revealContext.beginPath();
  revealContext.moveTo(revealLastPoint.x, revealLastPoint.y);
  revealContext.lineTo(next.x, next.y);
  revealContext.stroke();
  revealContext.globalCompositeOperation = "source-over";
  sparkleTrail(next);
  revealLastPoint = next;
  if (revealDistance >= revealCanvas.clientWidth * 4.4) finishDateReveal();
});

["pointerup", "pointercancel"].forEach((name) => {
  revealCanvas.addEventListener(name, () => {
    revealDrawing = false;
    revealLastPoint = null;
  });
});

document.querySelector("#revealSkip").addEventListener("click", finishDateReveal);
window.addEventListener("resize", sizeRevealCanvas);

if (revealComplete) {
  dateGate.remove();
} else {
  const dateObserver = new IntersectionObserver(
    (entries) => {
      if (invitationEntered && entries.some((entry) => entry.isIntersecting)) openDateGate();
    },
    { threshold: 0.18 },
  );
  dateObserver.observe(dateSection);
}

/* Música: suena siempre al entrar (sin opción de elegir). El botón flotante permite
   pausarla y solo aparece si el archivo existe. */
const audioToggle = document.querySelector("#audioToggle");
const invitationAudio = document.querySelector("#invitationAudio");
let audioFadeFrame = 0;
let audioAvailable = false;

function syncAudioControl(isPlaying) {
  audioToggle.classList.toggle("is-playing", isPlaying);
  audioToggle.setAttribute("aria-pressed", String(isPlaying));
  audioToggle.setAttribute("aria-label", isPlaying ? "Pausar música" : "Reproducir música");
}

function fadeAudioTo(targetVolume = 1, duration = 1600) {
  window.cancelAnimationFrame(audioFadeFrame);
  const startedAt = performance.now();
  const startingVolume = invitationAudio.volume;

  function step(now) {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    invitationAudio.volume = startingVolume + (targetVolume - startingVolume) * eased;
    if (progress < 1) audioFadeFrame = window.requestAnimationFrame(step);
  }

  audioFadeFrame = window.requestAnimationFrame(step);
}

async function startInvitationAudio() {
  window.cancelAnimationFrame(audioFadeFrame);
  invitationAudio.volume = 0.05;

  try {
    await invitationAudio.play();
    fadeAudioTo();
  } catch {
    syncAudioControl(false);
  }
}

function toggleInvitationAudio() {
  if (invitationAudio.paused) {
    startInvitationAudio();
  } else {
    window.cancelAnimationFrame(audioFadeFrame);
    invitationAudio.pause();
  }
}

// En iPhone el audio no se precarga hasta tocar la pantalla: se consulta el archivo.
fetch(invitationAudio.src, { method: "HEAD" })
  .then((response) => {
    audioAvailable = response.ok;
    audioToggle.hidden = !response.ok;
  })
  .catch(() => {
    audioAvailable = false;
  });

audioToggle.addEventListener("click", toggleInvitationAudio);
invitationAudio.addEventListener("play", () => syncAudioControl(true));
invitationAudio.addEventListener("pause", () => syncAudioControl(false));

/* Destellos rose gold que titilan sobre cada pieza; la portada lleva más. */
const sparklePanels = document.querySelectorAll(".invitation-intro, .panel:not(.panel--footer)");

sparklePanels.forEach((panel) => {
  const isCover = panel.matches(".panel--cover, .invitation-intro");
  const count = isCover ? 12 : 6;

  for (let i = 0; i < count; i += 1) {
    const sparkle = document.createElement("span");
    sparkle.className = "sparkle";
    sparkle.setAttribute("aria-hidden", "true");
    sparkle.style.setProperty("--x", `${6 + Math.random() * 88}%`);
    sparkle.style.setProperty("--y", `${10 + Math.random() * 80}%`);
    sparkle.style.setProperty("--size", `${(isCover ? 18 : 14) + Math.random() * 16}px`);
    sparkle.style.setProperty("--duration", `${2.4 + Math.random() * 2.6}s`);
    sparkle.style.setProperty("--delay", `${Math.random() * 4}s`);
    panel.append(sparkle);
  }
});

/* Intro: un solo botón. Dentro del toque arranca la música (los celulares lo exigen),
   suena el obturador, se cierra la cortina, dispara el flash y se abre a la portada,
   que entra desenfocada y hace autofoco. */
const coverPanel = document.querySelector(".panel--cover");

function setupInvitationIntro() {
  const intro = document.querySelector(".invitation-intro");
  const main = document.querySelector("#invitationMain");
  if (!intro) return;

  let leaving = false;

  intro.querySelector("#introEnter").addEventListener("click", (event) => {
    if (leaving) return;
    leaving = true;
    event.currentTarget.disabled = true;

    startInvitationAudio();
    playShutter();
    coverPanel.classList.add("is-focusing");

    intro.classList.add("is-leaving");
    window.setTimeout(() => {
      document.body.classList.remove("intro-is-open");
      intro.remove();
      window.scrollTo(0, 0);
      invitationEntered = true;
      main?.focus({ preventScroll: true });
      coverPanel.classList.add("is-focused");
      // Terminado el autofoco (y el flash), la portada queda siempre nítida.
      window.setTimeout(() => coverPanel.classList.remove("is-focusing", "is-focused"), 2600);
    }, reducedMotion ? 260 : 1500);
  });
}

setupInvitationIntro();

/* Galería "Un poquito de mí" en polaroids: resalta la foto centrada (las de los
   costados se inclinan en 3D), puntos de navegación y avance automático mientras
   está en pantalla. Tocando una foto se abre el visor. Las fotos que falten se quitan. */
const galleryPanel = document.querySelector(".panel--gallery");
const galleryTrack = document.querySelector("#galleryTrack");
const galleryDots = document.querySelector("#galleryDots");
let gallerySlides = [...galleryTrack.querySelectorAll(".gallery__slide")];
let galleryImages = [];
let galleryIndex = 0;
let galleryTimer = 0;
let galleryTouched = false;

function buildGalleryDots() {
  galleryDots.replaceChildren();
  gallerySlides.forEach((slide, index) => {
    slide.querySelector(".gallery__open").dataset.index = String(index);
    const dot = document.createElement("button");
    dot.type = "button";
    dot.tabIndex = -1;
    dot.addEventListener("click", () => {
      galleryTouched = true;
      stopGalleryAutoplay();
      goToSlide(index);
    });
    galleryDots.append(dot);
  });
  galleryImages = gallerySlides.map((slide) => slide.querySelector("img"));
  galleryPanel.hidden = gallerySlides.length === 0;
  syncGallery();
}

gallerySlides.forEach((slide) => {
  slide.querySelector("img").addEventListener(
    "error",
    () => {
      slide.remove();
      gallerySlides = gallerySlides.filter((item) => item !== slide);
      buildGalleryDots();
    },
    { once: true },
  );
});

function goToSlide(index) {
  const slide = gallerySlides[index];
  if (!slide) return;
  galleryTrack.scrollTo({
    left: slide.offsetLeft - (galleryTrack.clientWidth - slide.offsetWidth) / 2,
    behavior: reducedMotion ? "auto" : "smooth",
  });
}

function syncGallery() {
  const center = galleryTrack.scrollLeft + galleryTrack.clientWidth / 2;
  let closest = 0;
  let best = Infinity;
  gallerySlides.forEach((slide, index) => {
    const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center);
    if (distance < best) {
      best = distance;
      closest = index;
    }
  });
  galleryIndex = closest;
  gallerySlides.forEach((slide, index) => {
    slide.classList.toggle("is-active", index === closest);
    slide.classList.toggle("is-before", index < closest);
    slide.classList.toggle("is-after", index > closest);
  });
  [...galleryDots.children].forEach((dot, index) => dot.classList.toggle("is-active", index === closest));
}

function stopGalleryAutoplay() {
  window.clearInterval(galleryTimer);
  galleryTimer = 0;
}

function startGalleryAutoplay() {
  if (galleryTouched || galleryTimer || reducedMotion || gallerySlides.length < 2) return;
  galleryTimer = window.setInterval(() => goToSlide((galleryIndex + 1) % gallerySlides.length), 3400);
}

galleryTrack.addEventListener("scroll", () => requestAnimationFrame(syncGallery), { passive: true });
["pointerdown", "wheel", "keydown"].forEach((name) => {
  galleryTrack.addEventListener(name, () => {
    galleryTouched = true;
    stopGalleryAutoplay();
  }, { passive: true });
});

new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) startGalleryAutoplay();
    else stopGalleryAutoplay();
  },
  { threshold: 0.5 },
).observe(galleryTrack);

buildGalleryDots();

/* Visor de fotos: se abre en la foto tocada con un flash; flechas, deslizar o teclado. */
const photoViewer = document.querySelector("#photoViewer");
const photoViewerImg = document.querySelector("#photoViewerImg");
const photoViewerCount = document.querySelector("#photoViewerCount");
let viewerIndex = 0;
let viewerSwipeStart = null;

function showPhoto(index, direction = "") {
  viewerIndex = (index + galleryImages.length) % galleryImages.length;
  const source = galleryImages[viewerIndex];
  photoViewerImg.className = "photo-viewer__img";
  void photoViewerImg.offsetWidth; // reinicia la animación de entrada
  if (direction) photoViewerImg.classList.add(direction);
  photoViewerImg.src = source.currentSrc || source.src;
  photoViewerImg.alt = source.alt;
  photoViewerCount.textContent = `${viewerIndex + 1} / ${galleryImages.length}`;
}

galleryTrack.addEventListener("click", (event) => {
  const button = event.target.closest(".gallery__open");
  if (!button) return;
  const index = Number(button.dataset.index);
  galleryTouched = true;
  stopGalleryAutoplay();
  // Si se toca una foto de costado, primero se centra; si ya está al centro, se abre.
  if (index !== galleryIndex) {
    goToSlide(index);
    return;
  }
  showPhoto(index);
  photoViewer.showModal();
  playShutter();
  document.body.classList.add("modal-open");
});

photoViewer.addEventListener("click", (event) => {
  const action = event.target.closest("[data-viewer]")?.dataset.viewer;
  if (action === "close" || event.target === photoViewer) photoViewer.close();
  if (action === "prev") showPhoto(viewerIndex - 1, "is-prev");
  if (action === "next") showPhoto(viewerIndex + 1, "is-next");
});

photoViewer.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showPhoto(viewerIndex - 1, "is-prev");
  if (event.key === "ArrowRight") showPhoto(viewerIndex + 1, "is-next");
});

photoViewerImg.addEventListener("pointerdown", (event) => {
  viewerSwipeStart = event.clientX;
});

photoViewerImg.addEventListener("pointerup", (event) => {
  if (viewerSwipeStart === null) return;
  const delta = event.clientX - viewerSwipeStart;
  viewerSwipeStart = null;
  if (Math.abs(delta) < 40) return;
  if (delta < 0) showPhoto(viewerIndex + 1, "is-next");
  else showPhoto(viewerIndex - 1, "is-prev");
});

photoViewer.addEventListener("close", () => {
  syncModalState();
  goToSlide(viewerIndex);
});

/* Cámara que baja por la invitación con el scroll. Va zigzagueando suave e
   inclinándose hacia el lado al que va; en el medio de cada pantalla de scroll
   "saca una foto" de una forma distinta. Todo depende de la posición del scroll,
   así que al subir se rebobina. Al dejar de scrollear se estaciona asomada en el
   costado más cercano. */
const camRide = document.querySelector("#camRide");
const camMover = document.querySelector("#camMover");
const camPose = document.querySelector("#camPose");
const camLens = document.querySelector("#camLens");
const camRing = document.querySelector("#camRing");
const camFlash = document.querySelector("#camFlash");
const camPrint = document.querySelector("#camPrint");
const camShadow = document.querySelector("#camShadow");

const CAM_SHOTS = ["flash", "zoom", "polaroid", "tilt", "burst", "spin"];
let rideFrame = 0;
let rideIdleTimer = 0;
let rideUnparkTimer = 0;
let rideParked = false;
let rideFinaleDone = false;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const pulse = (u, at, width) => clamp01(1 - Math.abs(u - at) / width);
const NO_SHOT = { lift: 0, rotate: 0, scale: 1, zoom: 0, flash: 0, print: 0 };

// lift: salto; zoom: cuánto sale el lente; flash: intensidad del destello;
// print: cuánto asomó la polaroid (0 adentro, 1 afuera).
function shotPose(name, u) {
  const arc = Math.sin(Math.PI * u);
  const pose = { ...NO_SHOT, lift: arc * 0.35 };
  switch (name) {
    case "flash":
      pose.scale = 1 + 0.08 * arc;
      pose.flash = pulse(u, 0.5, 0.14);
      break;
    case "zoom":
      pose.zoom = arc;
      pose.flash = pulse(u, 0.62, 0.1);
      break;
    case "polaroid":
      pose.flash = pulse(u, 0.32, 0.1);
      pose.print = easeInOut(clamp01((u - 0.35) / 0.5));
      break;
    case "tilt":
      pose.rotate = -18 * arc;
      pose.flash = pulse(u, 0.5, 0.12);
      break;
    case "burst":
      pose.flash = Math.max(pulse(u, 0.3, 0.07), pulse(u, 0.5, 0.07), pulse(u, 0.7, 0.07));
      pose.scale = 1 + 0.04 * Math.abs(Math.sin(Math.PI * 6 * u));
      break;
    case "spin":
      pose.lift = arc;
      pose.rotate = 360 * easeInOut(u);
      pose.flash = pulse(u, 0.92, 0.08);
      break;
    default:
      break;
  }
  return pose;
}

function applyRide(x, tilt, pose) {
  const height = window.innerHeight * 0.12;
  const grow = 1 + pose.lift * 0.25;
  camRide.style.setProperty("--ride-x", `${x - camMover.offsetWidth / 2}px`);
  camRide.style.setProperty("--ride-y", `${-pose.lift * height}px`);
  camPose.style.transform = `rotate(${tilt + pose.rotate}deg) scale(${pose.scale * grow})`;
  camLens.style.transform = `scale(${1 + pose.zoom * 0.22})`;
  camRing.style.transform = `rotate(${pose.zoom * 160}deg)`;
  camFlash.style.opacity = String(pose.flash);
  camFlash.style.transform = `translate(-50%, -50%) scale(${0.4 + pose.flash * 1.1})`;
  camPrint.style.setProperty("--print", String(pose.print));
  camShadow.style.setProperty("--shadow-y", `${8 + pose.lift * 26}px`);
  camShadow.style.setProperty("--shadow-o", `${1 - Math.min(1, pose.lift) * 0.6}`);
}

function ridePath() {
  const width = camRide.clientWidth;
  const s = window.scrollY / window.innerHeight;
  return {
    s,
    x: width / 2 + width * 0.27 * Math.sin(Math.PI * s),
    tilt: 9 * Math.cos(Math.PI * s),
  };
}

function updateRide() {
  rideFrame = 0;
  const { s, x, tilt } = ridePath();
  const index = Math.floor(s);
  const u = clamp01((s - index - 0.28) / 0.44);
  const pose = u > 0 && u < 1 ? shotPose(CAM_SHOTS[index % CAM_SHOTS.length], u) : NO_SHOT;
  applyRide(x, tilt, pose);

  // Final de la invitación: salto con flash y estrellitas.
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (window.scrollY >= maxScroll - 4 && !rideFinaleDone) {
    rideFinaleDone = true;
    camPose.classList.remove("is-finale");
    void camPose.offsetWidth;
    camPose.classList.add("is-finale");
    rideStars();
  } else if (window.scrollY < maxScroll - window.innerHeight * 0.6) {
    rideFinaleDone = false;
  }
}

function rideStars() {
  const box = camMover.getBoundingClientRect();
  const host = camRide.getBoundingClientRect();
  const cx = box.left - host.left + box.width / 2;
  const cy = box.top - host.top + box.height / 2;
  for (let i = 0; i < 14; i += 1) {
    const star = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 14;
    const distance = 50 + Math.random() * 40;
    star.className = "ride-star";
    star.style.left = `${cx}px`;
    star.style.top = `${cy}px`;
    star.style.setProperty("--bx", `${Math.cos(angle) * distance}px`);
    star.style.setProperty("--by", `${Math.sin(angle) * distance}px`);
    camRide.append(star);
    window.setTimeout(() => star.remove(), 1050);
  }
}

// Al quedarse quieta: asomada en el costado más cercano, inclinada hacia adentro.
function parkRide() {
  const { x } = ridePath();
  const width = camRide.clientWidth;
  const left = x < width / 2;
  rideParked = true;
  camRide.classList.remove("is-unparking");
  camRide.classList.add("is-parking");
  applyRide(left ? 0 : width, left ? 14 : -14, NO_SHOT);
}

function onRideScroll() {
  if (rideParked) {
    rideParked = false;
    camRide.classList.remove("is-parking");
    camRide.classList.add("is-unparking");
    window.clearTimeout(rideUnparkTimer);
    rideUnparkTimer = window.setTimeout(() => camRide.classList.remove("is-unparking"), 360);
  }
  if (!rideFrame) rideFrame = requestAnimationFrame(updateRide);
  window.clearTimeout(rideIdleTimer);
  rideIdleTimer = window.setTimeout(parkRide, 650);
}

camPose.addEventListener("animationend", () => camPose.classList.remove("is-finale"));
window.addEventListener("scroll", onRideScroll, { passive: true });
window.addEventListener("resize", () => {
  updateRide();
  parkRide();
});
updateRide();
parkRide();
