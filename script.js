const STORAGE_KEY = "siuuu-count";
const MAX_EXTRA_US = 12;

const byId = (id) => document.getElementById(id);
const stage = byId("stage");
const video = byId("video");
const siuuuButton = byId("siuuu");
const siuuuText = byId("siuuuText");
const replayButton = byId("replay");
const fullscreenButton = byId("fullscreen");
const soundButton = byId("sound");
const canvas = byId("confettiCanvas");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function showNotice(text) {
  const notice = byId("notice");
  notice.textContent = text;
  notice.hidden = false;
}

function playVideo() {
  video.currentTime = 0;
  video.play().catch((error) => {
    if (error.name !== "AbortError") showNotice("The video did not play. Reload the page and try again.");
  });
}

video.addEventListener("playing", () => {
  stage.classList.add("playing"); 
  byId("notice").hidden = true;
  replayButton.disabled = false;
});

video.addEventListener("ended", () => stage.classList.remove("playing"));

function loadCount() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0; 
  }
}

function saveCount() {
  try {
    localStorage.setItem(STORAGE_KEY, count);
  } catch {
  }
}

function noteFor(n) {
  if (n === 0) return "Press the button";
  if (n % 7 === 0) return "Number 7 approves";
  if (n < 7) return `${7 - n} more to reach 7`;
  if (n < 50) return "Your neighbours heard that";
  return "Please drink some water";
}

let count = loadCount();

function showCount() {
  byId("count").textContent = count;
  byId("count").classList.toggle("long", count > 99);
  byId("note").textContent = noteFor(count);
  siuuuText.textContent = "SIUUU" + "U".repeat(Math.min(count, MAX_EXTRA_US));
  fitButtonText();
}

function fitButtonText() {
  siuuuText.style.fontSize = "100px";
  const byWidth = ((siuuuButton.clientWidth - 48) / siuuuText.offsetWidth) * 100;
  const byHeight = siuuuButton.clientHeight * 0.95;
  siuuuText.style.fontSize = Math.min(byWidth, byHeight) + "px";
}

const COLORS = ["#ffd31a", "#0b5d3b", "#fff8ec", "#2a0309"];
const ctx = canvas.getContext("2d");
let pieces = [];
let animating = false;
let lastTime = 0;

function throwConfetti(amount) {
  if (reducedMotion.matches) return;
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  for (let i = 0; i < amount; i++) {
    const fromLeft = i % 2 === 0;
    pieces.push({
      x: fromLeft ? 0 : canvas.width,
      y: canvas.height * 0.75,
      vx: (fromLeft ? 1 : -1) * Math.random() * canvas.width * 0.8,
      vy: -(0.6 + Math.random() * 0.9) * canvas.height,
      size: 8 + Math.random() * 10,
      angle: Math.random() * 6,
      spin: (Math.random() - 0.5) * 14,
      color: COLORS[i % COLORS.length],
    });
  }
  pieces = pieces.slice(-900);
  if (!animating) {
    animating = true;
    lastTime = performance.now();
    requestAnimationFrame(drawConfetti);
  }
}

function drawConfetti(now) {
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, 0.05);
  lastTime = now;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of pieces) {
    p.vy += canvas.height * 1.3 * dt; 
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    ctx.restore();
  }
  pieces = pieces.filter((p) => p.y < canvas.height + 30);
  animating = pieces.length > 0;
  if (animating) requestAnimationFrame(drawConfetti);
}

function shake() {
  const main = document.querySelector("main");
  main.classList.remove("shake");
  void main.offsetWidth; 
  main.classList.add("shake");
}

siuuuButton.addEventListener("click", () => {
  count++;
  saveCount();
  showCount();
  playVideo();
  shake();
  throwConfetti(count % 7 === 0 ? 400 : 140);
});

replayButton.addEventListener("click", playVideo);
byId("confetti").addEventListener("click", () => throwConfetti(200));

soundButton.addEventListener("click", () => {
  video.muted = !video.muted;
  soundButton.textContent = video.muted ? "Sound: off" : "Sound: on";
});

fullscreenButton.addEventListener("click", () => {
  if (!document.fullscreenEnabled) {
    if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    else showNotice("Fullscreen is not available in this browser.");
    return;
  }
  stage.requestFullscreen().catch(() => showNotice("Fullscreen is blocked here."));
});

document.addEventListener("fullscreenchange", () => {
  (document.fullscreenElement || document.body).append(canvas);
});

addEventListener("resize", fitButtonText);
document.fonts.ready.then(fitButtonText);
showCount();
