import { setupFilm } from "./film.js";

const chapters = [
  [`Entrance`, `UEM`, `Jaipur`, `University of Engineering & Management`],
  [`Main building`, `Main`, `building`, `Six columns frame the entrance.`],
  [
    `Courtyard`,
    `Campus`,
    `courtyard`,
    `Students gather here for the morning assembly.`,
  ],
  [
    `Residences`,
    `Student`,
    `residences`,
    `The campus has separate hostels for men and women.`,
  ],
  [
    `Sports`,
    `Sports`,
    `grounds`,
    `Outdoor courts and playing fields sit beside the hostels.`,
  ],
  [
    `Panorama`,
    `Campus`,
    `panorama`,
    `The 32-acre campus stretches back from the highway.`,
  ],
];

const canvas = document.querySelector("#scene");
const logoLink = document.querySelector("#logo-link");
const lightToggle = document.querySelector("#campus-light");
const backdrop = document.querySelector("#backdrop");
const scrollSpace = document.querySelector("#distance");
const menu = document.querySelector("#menu");
const menuToggle = document.querySelector("#open");
const cinema = document.querySelector("#cinema");
const copy = document.querySelector("#copy");
const location = copy.querySelector(".location");
const heading = copy.querySelector("h1");
const description = copy.querySelector("p");
const animatedCopy = [
  { element: location, delay: 0, travel: 10 },
  { element: heading, delay: 0.035, travel: 18 },
  { element: description, delay: 0.07, travel: 24 },
];
const hint = document.querySelector("#hint");
const replay = document.querySelector("#replay");
const chapterNav = document.querySelector("footer nav");
const menuNav = menu.querySelector("nav");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const portrait = matchMedia("(orientation: portrait)");

const stills = [];
const gateStill = new Image();
gateStill.alt = "";
gateStill.style.zIndex = 1;
gateStill.hidden = true;
backdrop.append(gateStill);
let night = 0;
let targetNight = 0;
let scrollDistance;
let targetPosition;
let position;
let activeChapter;
let animationFrame;
let previousFrameTime;
let drawFlight;
let pixelBudget = 1_850_000;
let slowFrames = 0;

const clamp = (value) => Math.min(1, Math.max(0, value));

function smoothstep(value) {
  const progress = clamp(value);
  return progress ** 2 * (3 - 2 * progress);
}

function chapterPosition(index) {
  return index + 0.5;
}

function scheduleFrame() {
  animationFrame ||= requestAnimationFrame(render);
}

function syncScroll() {
  targetPosition = chapters.length * clamp(scrollY / scrollDistance);
  scheduleFrame();
}

function jumpToChapter(index, progress = chapterPosition(index)) {
  if (menu.open) menu.close();
  scrollTo(0, (scrollDistance * progress) / chapters.length);
  syncScroll();
  position = targetPosition;
}

const chapterControls = chapters.map(([label], index) => {
  const preview = new Image();
  preview.loading = "lazy";
  preview.src = index ? `media/view${index}.webp` : "media/view-gate.webp";
  preview.alt = "";

  const tab = document.createElement("button");
  tab.className = "chapter";
  tab.setAttribute("aria-label", label);
  tab.innerHTML = `<span class="num">0${index + 1}</span><span class="label">${label}</span>`;
  const item = tab.cloneNode(true);
  item.append(preview);
  tab.insertAdjacentHTML(
    "afterbegin",
    '<span class="track"><span class="fill"></span></span>',
  );
  tab.onclick = item.onclick = () => jumpToChapter(index);
  chapterNav.append(tab);
  menuNav.append(item);
  return { tab, item, fill: tab.querySelector(".fill") };
});

function showDialog(dialog) {
  dialog.showModal();
  document.documentElement.classList.add("locked");
}

for (const dialog of [menu, cinema]) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclose = () => {
    if (dialog === menu && !menu.open) {
      menuToggle.setAttribute("aria-expanded", "false");
      if (!cinema.open) menuToggle.focus({ preventScroll: true });
    }
    if (!menu.open && !cinema.open)
      document.documentElement.classList.remove("locked");
    scheduleFrame();
  };
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    ) {
      dialog.close();
    }
  };
}

// Keeps the AscelStack link over the floating logo wherever it is on screen.
function placeLogoLink(spot) {
  const { clientWidth, clientHeight } = canvas;
  const onScreen =
    spot &&
    spot.x > -0.05 &&
    spot.x < 1.05 &&
    spot.y > -0.05 &&
    spot.y < 1.05 &&
    spot.width * clientWidth > 12;
  logoLink.hidden = !onScreen;
  if (!onScreen) return;
  const width = Math.max(44, spot.width * clientWidth);
  const height = Math.max(44, spot.height * clientHeight);
  Object.assign(logoLink.style, {
    left: `${spot.x * clientWidth - width / 2}px`,
    top: `${spot.y * clientHeight - height / 2}px`,
    width: `${width}px`,
    height: `${height}px`,
  });
}

async function loadFlight() {
  try {
    const { startFlight } = await import("./flight.js");
    drawFlight = await startFlight(canvas);
    scheduleFrame();
  } catch (error) {
    console.info("Using illustrated chapter views.", error);
  }
}

function resize() {
  const { clientWidth, clientHeight } = canvas;
  const ratio = Math.min(
    devicePixelRatio,
    2,
    Math.sqrt(pixelBudget / (clientWidth * clientHeight)),
  );
  const width = Math.round(clientWidth * ratio);
  const height = Math.round(clientHeight * ratio);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const previousDistance = scrollDistance;
  scrollDistance = Math.max(1, scrollSpace.offsetHeight);
  if (previousDistance && scrollDistance !== previousDistance) {
    scrollTo(0, (targetPosition * scrollDistance) / chapters.length);
  }
  syncScroll();
  if (scrollDistance !== previousDistance) position = targetPosition;
}

function drawStills(chapter, progress) {
  const orientation = portrait.matches ? "portrait" : "view";
  const prefix = targetNight ? `night-${orientation}` : orientation;
  const stillPosition = chapter + (reducedMotion.matches ? 0.5 : progress);
  const first = Math.max(0, Math.floor(stillPosition - 0.5));
  gateStill.hidden = chapter !== 0 || stillPosition <= 0;
  if (!gateStill.hidden) {
    const gateSource = `media/${prefix}-gate.webp`;
    if (gateStill.getAttribute("src") !== gateSource)
      gateStill.src = gateSource;
    gateStill.style.opacity = smoothstep(stillPosition / 0.48);
  }
  for (let index = 0; index < chapters.length; index++) {
    if (index !== first && index !== first + 1) {
      if (stills[index]) stills[index].hidden = true;
      continue;
    }
    if (!stills[index]) {
      const still = new Image();
      still.alt = "";
      still.style.zIndex = index * 2;
      backdrop.append(still);
      stills[index] = still;
    }
    const still = stills[index];
    const source = `media/${prefix}${index}.webp`;
    if (still.getAttribute("src") !== source) still.src = source;
    still.hidden = false;
    still.style.opacity =
      index === first ? 1 : smoothstep((stillPosition - index + 0.22) / 0.44);
    still.style.transform = reducedMotion.matches
      ? "none"
      : `scale(${1 + 0.11 * clamp(stillPosition - index)})`;
  }
}

function render(time) {
  animationFrame = 0;
  const frameTime = time - previousFrameTime;
  const elapsed = Math.min(frameTime || 16, 45);
  previousFrameTime = time;
  const remaining = targetPosition - position;
  if (Math.abs(remaining) > 0.00006 && !reducedMotion.matches) {
    slowFrames =
      frameTime > 26 && frameTime < 120
        ? slowFrames + 1
        : Math.max(0, slowFrames - 1);
    const pixels = canvas.width * canvas.height;
    if (drawFlight && slowFrames >= 24 && pixels > 500_000) {
      pixelBudget = pixels * 0.7;
      slowFrames = 0;
      resize();
    }
    position += remaining * (1 - Math.exp(-elapsed / 125));
    scheduleFrame();
  } else {
    position = targetPosition;
  }

  const lightingChange = targetNight - night;
  if (
    drawFlight &&
    !reducedMotion.matches &&
    Math.abs(lightingChange) > 0.002
  ) {
    night += lightingChange * (1 - Math.exp(-elapsed / 125));
    scheduleFrame();
  } else {
    night = targetNight;
  }

  const chapter = Math.min(chapters.length - 1, Math.floor(position));
  const progress = position - chapter;
  if (drawFlight) {
    const logoSpot = drawFlight(
      reducedMotion.matches ? chapterPosition(chapter) : position,
      night,
    );
    placeLogoLink(logoSpot);
    canvas.style.visibility = "visible";
    backdrop.hidden = true;
  } else {
    logoLink.hidden = true;
    backdrop.hidden = false;
    drawStills(chapter, progress);
  }

  if (activeChapter !== chapter) {
    activeChapter = chapter;
    const [, title, emphasis, summary] = chapters[chapter];
    const accent = document.createElement("em");
    accent.textContent = emphasis;
    copy.dataset.part = chapter;
    location.querySelector("span").textContent = chapter
      ? "UEM Jaipur"
      : "Rajasthan, India";
    heading.replaceChildren(title + " ", accent);
    description.textContent = summary;
    chapterControls.forEach(({ tab, item, fill }, index) => {
      for (const control of [tab, item]) {
        control.classList.toggle("active", index === chapter);
        control.setAttribute(
          "aria-current",
          index === chapter ? "step" : "false",
        );
      }
      fill.style.transform = index < chapter ? "scaleX(1)" : "scaleX(0)";
    });
  }

  const { tab, fill } = chapterControls[chapter];
  fill.style.transform = `scaleX(${progress})`;
  tab.style.setProperty("--at", `${progress * 100}%`);
  for (const part of animatedCopy) {
    const fadeIn = chapter ? smoothstep((progress - part.delay) / 0.17) : 1;
    const fadeOut =
      chapter === chapters.length - 1
        ? 1
        : smoothstep((1 - progress - part.delay) / 0.17);
    const opacity = reducedMotion.matches ? 1 : fadeIn * fadeOut;
    const offset = reducedMotion.matches ? 0 : (fadeOut - fadeIn) * part.travel;
    if (part.opacity === opacity && part.offset === offset) continue;
    part.opacity = opacity;
    part.offset = offset;
    part.element.style.opacity = opacity;
    part.element.style.transform = offset ? `translateY(${offset}px)` : "";
  }

  const finished = position >= chapters.length - 0.04;
  hint.hidden = finished;
  replay.hidden = !finished;
}

replay.onclick = () => jumpToChapter(0, 0);
menuToggle.onclick = () => {
  showDialog(menu);
  menuToggle.setAttribute("aria-expanded", "true");
};
lightToggle.onclick = () => {
  targetNight = 1 - targetNight;
  lightToggle.setAttribute("aria-pressed", String(Boolean(targetNight)));
  document.querySelector('meta[name="theme-color"]').content = targetNight
    ? "#0b1424"
    : "#131e21";
  scheduleFrame();
};
setupFilm(cinema, document.querySelector("#watch"), showDialog);

canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  canvas.style.visibility = "hidden";
  drawFlight = null;
  scheduleFrame();
});
canvas.addEventListener("webglcontextrestored", loadFlight);
addEventListener("scroll", syncScroll, { passive: true });
addEventListener("resize", resize);
reducedMotion.addEventListener("change", resize);
resize();
loadFlight();
