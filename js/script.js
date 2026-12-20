/* ============================================================
   Merry Christmas, Wifey — script
   Edit CONFIG below to change the song or your anniversary date.
   ============================================================ */

const CONFIG = {
  /* Christmas music — drop your file at "assets/music.mp3". */
  music: {
    src: "assets/music.mp3",
    title: "We Wish You a Merry Christmas",
    artist: "Audionautix",
  },
  /* The day you became "us" — used for the live days counter. */
  togetherSince: "2026-09-05T23:34:00+08:00",
};

/* ---------------- helpers ---------------- */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const params = new URLSearchParams(window.location.search);
const STILL = params.has("still");

if (STILL) document.documentElement.classList.add("is-still");

const HEART_CHARS = ["♥", "❤", "♡", "✦", "❄", "💗"];
const SNOW_CHARS = ["❄", "✦", "♥", "✧"];
const BURST_COLORS = [
  "#b52b40",
  "#d94a59",
  "#e98a91",
  "#f4c56b",
  "#ffe3a3",
  "#fff5e0",
];

/* ---------------- sound effects ---------------- */

const SFX = {
  globe: { src: "assets/sfx/magic-chime.mp3", volume: 0.45 },
  unwrap: { src: "assets/sfx/gift-unwrap.mp3", volume: 0.42 },
  jingle: { src: "assets/sfx/jingle-bells.mp3", volume: 0.38 },
  bell: { src: "assets/sfx/bell-ding.mp3", volume: 0.4 },
  shutter: { src: "assets/sfx/camera-shutter.mp3", volume: 0.7 },
  page: { src: "assets/sfx/page-turn.mp3", volume: 0.45 },
  click: { src: "assets/sfx/soft-click.mp3", volume: 0.35 },
  hugChime: { src: "assets/sfx/hug-chime.mp3", volume: 0.45 },
  hugKiss: { src: "assets/sfx/kiss.mp3", volume: 0.28 },
};

const sfxPools = new Map();
const sfxLastPlayed = new Map();

Object.keys(SFX).forEach((name) => {
  const audio = new Audio(SFX[name].src);
  audio.preload = "auto";
  sfxPools.set(name, [audio]);
});

function playSfx(name, options = {}) {
  const def = SFX[name];
  if (!def) return;

  const now = performance.now();
  const cooldown = options.cooldown ?? 80;
  if (now - (sfxLastPlayed.get(name) || 0) < cooldown) return;
  sfxLastPlayed.set(name, now);

  let pool = sfxPools.get(name);
  if (!pool) {
    pool = [];
    sfxPools.set(name, pool);
  }

  let audio = pool.find((entry) => entry.paused || entry.ended);
  if (!audio) {
    if (pool.length >= 3) return;
    audio = new Audio(def.src);
    audio.preload = "auto";
    pool.push(audio);
  }

  audio.volume = Math.max(0, Math.min(1, options.volume ?? def.volume));

  try {
    audio.currentTime = 0;
  } catch {
    /* ignore */
  }

  const attempt = audio.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(() => {});
  }
}

function playHugSfx() {
  playSfx("hugChime");
  window.setTimeout(() => playSfx("hugKiss", { volume: 0.28 }), 130);
}

/* ---------------- heart / snow bursts ---------------- */

function burst(x, y, count, chars = HEART_CHARS, minSize = 10, maxSize = 26) {
  if (reduceMotion || STILL) return;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "burst";
    el.textContent = chars[Math.floor(Math.random() * chars.length)];
    el.setAttribute("aria-hidden", "true");

    const angle = Math.random() * Math.PI * 2;
    const distance = 28 + Math.random() * 118;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 42 - Math.random() * 46;

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)];
    el.style.fontSize = `${minSize + Math.random() * (maxSize - minSize)}px`;
    el.style.setProperty("--tx", `${tx.toFixed(1)}px`);
    el.style.setProperty("--ty", `${ty.toFixed(1)}px`);
    el.style.setProperty("--rot", `${((Math.random() - 0.5) * 120).toFixed(0)}deg`);
    el.style.animationDuration = `${(0.95 + Math.random() * 0.65).toFixed(2)}s`;
    el.style.animationDelay = `${(Math.random() * 0.08).toFixed(2)}s`;

    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 2000);
  }
}

/* ============================================================
   1. FALLING SNOW (page-wide canvas)
   ============================================================ */

const snowCanvas = $("#snow");
const snowCtx = snowCanvas ? snowCanvas.getContext("2d") : null;
let SW = 0;
let SH = 0;
let snowflakes = [];
let snowRaf = 0;
let snowDpr = 1;

function makeSnowflake(anywhere = false) {
  const r = 0.7 + Math.random() * 2.1;
  return {
    x: Math.random() * SW,
    y: anywhere ? Math.random() * SH : -12,
    r,
    vy: (0.28 + Math.random() * 0.82) * (0.62 + r * 0.34),
    drift: (Math.random() - 0.5) * 0.28,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.004 + Math.random() * 0.009,
    alpha: 0.28 + Math.random() * 0.55,
  };
}

function drawSnow() {
  if (!snowCtx) return;
  snowCtx.clearRect(0, 0, SW, SH);

  for (const f of snowflakes) {
    snowCtx.beginPath();
    snowCtx.fillStyle = `rgba(203, 121, 118, ${f.alpha.toFixed(2)})`;
    snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    snowCtx.fill();
  }
}

function resizeSnow() {
  if (!snowCanvas || !snowCtx) return;

  SW = window.innerWidth;
  SH = window.innerHeight;
  snowDpr = Math.min(window.devicePixelRatio || 1, 2);

  snowCanvas.width = Math.round(SW * snowDpr);
  snowCanvas.height = Math.round(SH * snowDpr);
  snowCanvas.style.width = `${SW}px`;
  snowCanvas.style.height = `${SH}px`;
  snowCtx.setTransform(snowDpr, 0, 0, snowDpr, 0, 0);

  const count = Math.min(
    115,
    Math.max(34, Math.round((SW * SH) / 15500)),
  );
  snowflakes = Array.from({ length: count }, () => makeSnowflake(true));

  if (reduceMotion || STILL) drawSnow();
}

function stepSnow() {
  for (const f of snowflakes) {
    f.sway += f.swaySpeed;
    f.x += f.drift + Math.sin(f.sway) * 0.22;
    f.y += f.vy;

    if (f.y > SH + 12) {
      f.y = -12;
      f.x = Math.random() * SW;
    }
    if (f.x < -12) f.x = SW + 12;
    else if (f.x > SW + 12) f.x = -12;
  }

  drawSnow();
  snowRaf = window.requestAnimationFrame(stepSnow);
}

if (snowCanvas && snowCtx) {
  resizeSnow();
  window.addEventListener("resize", resizeSnow);

  if (!reduceMotion && !STILL) {
    snowRaf = window.requestAnimationFrame(stepSnow);
  }
}

/* ============================================================
   2. HERO STARS
   ============================================================ */

const starsWrap = $("#stars");

if (starsWrap) {
  const frag = document.createDocumentFragment();

  for (let i = 0; i < 74; i++) {
    const star = document.createElement("span");
    star.className = "star";

    const big = Math.random() < 0.16;
    const size = big ? 2.5 + Math.random() * 1.5 : 1 + Math.random() * 1.4;

    star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
    star.style.top = `${(Math.random() * 76).toFixed(2)}%`;
    star.style.setProperty("--s", `${size.toFixed(1)}px`);
    star.style.setProperty("--d", `${(2.6 + Math.random() * 4.8).toFixed(2)}s`);
    star.style.setProperty("--delay", `${(-Math.random() * 7).toFixed(2)}s`);

    frag.appendChild(star);
  }

  starsWrap.appendChild(frag);
}

/* ============================================================
   3. MUSIC — our song
   ============================================================ */

const music = $("#bgMusic");
const musicBtn = $("#musicBtn");
const musicTitle = $("#musicTitle");
const musicArtist = $("#musicArtist");
const song = CONFIG.music || {};
let musicOn = false;

if (musicTitle) {
  musicTitle.textContent = song.title || "We Wish You a Merry Christmas";
}
if (musicArtist) musicArtist.textContent = song.artist || "Audionautix";
if (music && song.src) music.src = song.src;

function setPlaying(on) {
  musicOn = on;
  musicBtn?.classList.toggle("is-playing", on);
  musicBtn?.setAttribute("aria-pressed", String(on));
  musicBtn?.setAttribute(
    "aria-label",
    `${on ? "Pause" : "Play"} ${song.title || "our song"}`,
  );
}

function playMusic() {
  if (!music || !song.src) return;
  music.volume = 0.55;

  const attempt = music.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(() => {});
  }
}

musicBtn?.addEventListener("click", () => {
  if (!music) return;
  playSfx("click", { volume: 0.25 });

  if (musicOn) {
    music.pause();
    setPlaying(false);
  } else {
    playMusic();
  }
});

function showMusicError() {
  if (musicArtist) musicArtist.textContent = "Add music.mp3";
  if (musicBtn) {
    musicBtn.style.opacity = "0.6";
    musicBtn.title = "Add your song at assets/music.mp3";
  }
}

music?.addEventListener("play", () => setPlaying(true));
music?.addEventListener("pause", () => setPlaying(false));
music?.addEventListener("error", showMusicError);
if (music && music.error) showMusicError();

/* ============================================================
   4. SNOW GLOBE
   ============================================================ */

const globe = $("#globe");
const globeSnow = $("#globeSnow");
const globeWeather = $("#globeWeather");
const globeHint = $("#globeHint");
const shakeBtn = $("#shakeBtn");
let shakeTimer = 0;

if (globeSnow) {
  for (let i = 0; i < 26; i++) {
    const flake = document.createElement("span");
    flake.className = "flake";
    flake.style.setProperty("--x", `${(5 + Math.random() * 90).toFixed(1)}%`);
    flake.style.setProperty("--s", `${(2.4 + Math.random() * 4.4).toFixed(1)}px`);
    flake.style.setProperty(
      "--dur",
      `${(4.5 + Math.random() * 5).toFixed(2)}s`,
    );
    flake.style.setProperty(
      "--delay",
      `${(-Math.random() * 9.5).toFixed(2)}s`,
    );
    flake.style.setProperty(
      "--drift",
      `${((Math.random() - 0.5) * 34).toFixed(0)}px`,
    );
    globeSnow.appendChild(flake);
  }
}

function shakeGlobe() {
  if (!globe) return;

  playSfx("globe", { cooldown: 450 });
  playMusic();

  globe.classList.remove("is-shaking");
  void globe.offsetWidth;
  globe.classList.add("is-shaking");

  window.clearTimeout(shakeTimer);
  shakeTimer = window.setTimeout(() => {
    globe.classList.remove("is-shaking");
  }, 900);

  if (globeHint) globeHint.classList.add("is-hidden");

  if (globeWeather) {
    globeWeather.innerHTML = "";

    if (!reduceMotion && !STILL) {
      for (let i = 0; i < 40; i++) {
        const flake = document.createElement("span");
        flake.className = "flake";
        flake.style.setProperty(
          "--x",
          `${(5 + Math.random() * 90).toFixed(1)}%`,
        );
        flake.style.setProperty(
          "--s",
          `${(2.6 + Math.random() * 4.8).toFixed(1)}px`,
        );
        flake.style.setProperty(
          "--dur",
          `${(1.05 + Math.random() * 1.15).toFixed(2)}s`,
        );
        flake.style.setProperty(
          "--delay",
          `${(Math.random() * 0.32).toFixed(2)}s`,
        );
        flake.style.setProperty(
          "--drift",
          `${((Math.random() - 0.5) * 72).toFixed(0)}px`,
        );
        globeWeather.appendChild(flake);
      }

      window.setTimeout(() => {
        globeWeather.innerHTML = "";
      }, 3000);
    }
  }

  const rect = globe.getBoundingClientRect();
  burst(
    rect.left + rect.width / 2,
    rect.top + rect.height * 0.34,
    9,
    SNOW_CHARS,
    10,
    20,
  );
}

globe?.addEventListener("click", shakeGlobe);
shakeBtn?.addEventListener("click", shakeGlobe);

/* ============================================================
   5. GIFT BOX
   ============================================================ */

const giftStage = $("#giftStage");
const presentBtn = $("#presentBtn");
const giftNote = $("#giftNote");
const giftPrompt = $("#giftPrompt");
const giftExtras = $("#giftExtras");
const giftClose = $("#giftClose");
const heroGiftBtn = $("#heroGiftBtn");
let giftOpen = false;
let giftSfxTimer = 0;

function playGiftOpenSfx() {
  window.clearTimeout(giftSfxTimer);
  playSfx("unwrap", { cooldown: 0 });
  giftSfxTimer = window.setTimeout(
    () => playSfx("jingle", { cooldown: 0 }),
    340,
  );
}

function setGift(open, celebrate = false) {
  if (!giftStage || !presentBtn || !giftNote) return;

  const wasOpen = giftOpen;
  giftOpen = open;
  giftStage.classList.toggle("is-open", open);
  presentBtn.setAttribute("aria-expanded", String(open));
  presentBtn.setAttribute("aria-label", open ? "Close your gift" : "Open your gift");
  giftNote.hidden = !open;
  if (giftPrompt) giftPrompt.hidden = open;
  if (giftExtras) giftExtras.hidden = !open;

  if (open) {
    playMusic();

    if (!wasOpen) playGiftOpenSfx();

    if (celebrate) {
      const rect = presentBtn.getBoundingClientRect();
      burst(
        rect.left + rect.width / 2,
        rect.top + rect.height * 0.3,
        34,
        HEART_CHARS,
        12,
        30,
      );
    }
  } else if (wasOpen) {
    window.clearTimeout(giftSfxTimer);
    playSfx("click");
  }
}

presentBtn?.addEventListener("click", () => {
  setGift(!giftOpen, !giftOpen);
});

giftClose?.addEventListener("click", () => {
  setGift(false);
  presentBtn?.focus({ preventScroll: true });
});

heroGiftBtn?.addEventListener("click", (event) => {
  event.preventDefault();
  playMusic();

  const target = $("#gift");
  if (!target) return;

  target.scrollIntoView({
    behavior: reduceMotion || STILL ? "auto" : "smooth",
    block: "start",
  });

  if (STILL) {
    setGift(true, false);
  } else {
    window.setTimeout(
      () => setGift(true, true),
      reduceMotion ? 80 : 560,
    );
  }
});

/* ============================================================
   6. COUPONS
   ============================================================ */

$$(".coupon").forEach((coupon) => {
  const claim = coupon.querySelector(".coupon__claim");
  const heart = coupon.querySelector(".coupon__heart");

  coupon.addEventListener("click", (event) => {
    const on = !coupon.classList.contains("is-redeemed");

    coupon.classList.toggle("is-redeemed", on);
    coupon.setAttribute("aria-pressed", String(on));

    if (claim) {
      claim.textContent = on ? "Claimed — I owe you this 💗" : "Tap to claim";
    }
    if (heart) heart.textContent = on ? "♥" : "♡";

    if (on) {
      playSfx("bell");
      playMusic();

      const rect = coupon.getBoundingClientRect();
      const x =
        event.clientX && event.clientY
          ? event.clientX
          : rect.left + rect.width / 2;
      const y =
        event.clientX && event.clientY
          ? event.clientY
          : rect.top + rect.height / 2;

      burst(x, y, 18, HEART_CHARS, 10, 24);
    } else {
      playSfx("click");
    }
  });
});

/* ============================================================
   7. GALLERY + LIGHTBOX
   ============================================================ */

const snapButtons = $$(".snap");
const galleryItems = snapButtons
  .map((btn) => {
    const img = btn.querySelector("img");
    const caption =
      btn.dataset.caption ||
      btn.querySelector(".snap__cap")?.textContent.trim() ||
      "";

    return img ? { btn, img, caption } : null;
  })
  .filter(Boolean);

const lightbox = $("#lightbox");
const lightboxImg = $("#lightboxImg");
const lightboxCaption = $("#lightboxCaption");
const lightboxCount = $("#lightboxCount");
const lightboxClose = $("#lightboxClose");
const lightboxPrev = $("#lightboxPrev");
const lightboxNext = $("#lightboxNext");

let lbIndex = 0;
let lbLastFocus = null;
let lbCloseTimer = 0;

function showLightboxAt(index) {
  if (!galleryItems.length) return;

  lbIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[lbIndex];
  const source = item.img.currentSrc || item.img.src;

  if (lightboxImg) {
    lightboxImg.src = source;
    lightboxImg.alt = item.img.alt || item.caption;
  }
  if (lightboxCaption) lightboxCaption.textContent = item.caption;
  if (lightboxCount) {
    lightboxCount.textContent = `${lbIndex + 1} / ${galleryItems.length}`;
  }
}

function openLightbox(index) {
  if (!lightbox) return;

  playSfx("shutter");
  window.clearTimeout(lbCloseTimer);
  lbLastFocus = document.activeElement;
  showLightboxAt(index);

  lightbox.hidden = false;
  window.requestAnimationFrame(() => lightbox.classList.add("is-open"));
  document.body.classList.add("is-locked");
  lightboxClose?.focus({ preventScroll: true });
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;

  playSfx("click");
  lightbox.classList.remove("is-open");
  document.body.classList.remove("is-locked");

  lbCloseTimer = window.setTimeout(
    () => {
      lightbox.hidden = true;
      lightboxImg?.removeAttribute("src");
    },
    STILL ? 0 : 300,
  );

  if (lbLastFocus && typeof lbLastFocus.focus === "function") {
    lbLastFocus.focus({ preventScroll: true });
  }
}

galleryItems.forEach((item, index) => {
  item.btn.addEventListener("click", () => openLightbox(index));
});

function stepLightbox(delta) {
  showLightboxAt(lbIndex + delta);
  playSfx("page", { cooldown: 110 });
}

lightboxClose?.addEventListener("click", closeLightbox);
lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
lightboxNext?.addEventListener("click", () => stepLightbox(1));

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (!lightbox || lightbox.hidden) return;

  if (event.key === "Escape") closeLightbox();
  else if (event.key === "ArrowLeft") stepLightbox(-1);
  else if (event.key === "ArrowRight") stepLightbox(1);
});

/* ============================================================
   8. CLOSING — hugs & hearts
   ============================================================ */

const hugBtn = $("#hugBtn");
let hugTimer = 0;

hugBtn?.addEventListener("click", () => {
  playHugSfx();
  const rect = hugBtn.getBoundingClientRect();
  const label = hugBtn.querySelector("span");

  burst(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
    36,
    HEART_CHARS,
    12,
    30,
  );

  if (label) {
    label.textContent = "Catch mo, wifey! 💗";
    window.clearTimeout(hugTimer);
    hugTimer = window.setTimeout(() => {
      label.textContent = "Send hugs & hearts";
    }, 2600);
  }
});

/* ============================================================
   9. DAYS TOGETHER
   ============================================================ */

const daysTogether = $("#daysTogether");

if (daysTogether) {
  const start = new Date(CONFIG.togetherSince).getTime();
  const days = Math.max(0, Math.floor((Date.now() - start) / 86400000));
  daysTogether.textContent = days.toLocaleString("en-US");
}

/* ============================================================
   10. SCROLL — progress, top bar, dock
   ============================================================ */

const topbar = $("#topbar");
const dock = $("#dock");
const dockLinks = $$(".dock__link");
const progressBar = $("#progressBar");
const sectionIds = ["home", "gift", "coupons", "memories", "letter"];
const sectionEls = sectionIds
  .map((id) => document.getElementById(id))
  .filter(Boolean);

let lastScrollY = window.scrollY;
let ticking = false;

function updateScrollUi() {
  const y = window.scrollY;

  topbar?.classList.toggle("is-scrolled", y > 32);

  if (progressBar) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
  }

  const line = y + window.innerHeight * 0.42;
  let current = sectionEls[0]?.id || "home";

  sectionEls.forEach((section) => {
    const top = section.getBoundingClientRect().top + y;
    if (top <= line) current = section.id;
  });

  dockLinks.forEach((link) => {
    link.classList.toggle("is-active", link.dataset.section === current);
  });
}

function onScroll() {
  const y = window.scrollY;
  const delta = y - lastScrollY;

  if (dock) {
    if (y > 460 && delta > 4) dock.classList.add("is-hidden");
    else if (delta < -4 || y <= 460) dock.classList.remove("is-hidden");
  }

  lastScrollY = y;

  if (!ticking) {
    ticking = true;
    window.requestAnimationFrame(() => {
      updateScrollUi();
      ticking = false;
    });
  }
}

dockLinks.forEach((link) => {
  link.addEventListener("click", () => {
    dockLinks.forEach((other) =>
      other.classList.toggle("is-active", other === link),
    );
  });
});

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", updateScrollUi);
window.addEventListener("load", updateScrollUi);

updateScrollUi();

/* ============================================================
   11. SCROLL REVEAL
   ============================================================ */

const revealEls = $$(".reveal");

if (STILL || reduceMotion) {
  revealEls.forEach((el) => el.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

/* Let the head fallback know the script is alive. */
window.__christmasReady = true;
