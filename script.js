const HER_NAME = "Amy";
const YOUR_NAME = "Akshay";

const MESSAGE =
  "Three years of being my Valentine hasn’t been nearly enough, love every moment of our relationship and I’d love nothing more for you to be my forever Valentine again?";

document.getElementById("herName").textContent = HER_NAME;
document.getElementById("yourName").textContent = YOUR_NAME;
document.getElementById("message").textContent = MESSAGE;

const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const answer = document.getElementById("answer");

/* ---------------- YES CLICK ---------------- */
yesBtn.addEventListener("click", () => {
  yesBtn.classList.remove("pop");
  void yesBtn.offsetWidth; // reflow
  yesBtn.classList.add("pop");

  answer.textContent = `YAY 💘 I love you, ${HER_NAME}. Happy Valentine’s Day!`;
  popHearts(160);
});

/* ---------------- NO TELEPORT (DESKTOP + MOBILE) ---------------- */
function teleportNo(){
  // Keep teleport in the button area so it doesn't cover text
  const rect = yesBtn.parentElement.getBoundingClientRect();

  const pad = 10;
  const bw = noBtn.offsetWidth || 140;
  const bh = noBtn.offsetHeight || 44;

  const minX = Math.max(pad, rect.left - 40);
  const maxX = Math.min(window.innerWidth - bw - pad, rect.right + 40);
  const minY = Math.max(pad, rect.top - 20);
  const maxY = Math.min(window.innerHeight - bh - pad, rect.bottom + 140);

  const x = minX + Math.random() * Math.max(1, (maxX - minX));
  const y = minY + Math.random() * Math.max(1, (maxY - minY));

  noBtn.style.position = "fixed";
  noBtn.style.left = x + "px";
  noBtn.style.top  = y + "px";
}

// Desktop hover
noBtn.addEventListener("mouseover", teleportNo);

// Mobile tap
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  teleportNo();
}, { passive:false });

// Block clicking No
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  answer.textContent = "Almost 😌… but the answer is YES 💘";
  teleportNo();
  popHearts(40);
});

/* ---------------- HEARTS CANVAS (FIXED - NO GHOST MARKS) ---------------- */
const canvas = document.getElementById("hearts");
const ctx = canvas.getContext("2d", { alpha: true });

function resize(){
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width  = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

let hearts = [];
let raf = null;

function popHearts(count){
  const ox = window.innerWidth / 2;
  const oy = window.innerHeight / 3;

  for (let i=0;i<count;i++){
    hearts.push({
      x: ox, y: oy,
      vx: (Math.random()-0.5) * 9,
      vy: Math.random() * -10 - 6,
      g: 0.28 + Math.random() * 0.10,
      s: 6 + Math.random() * 10,
      a: 1,
      r: Math.random() * Math.PI * 2,
      vr: (Math.random()-0.5) * 0.25,
      tint: Math.random()
    });
  }

  if (!raf) raf = requestAnimationFrame(tick);
}

function tick(){
  // Clear using real canvas pixels (prevents ghost marks)
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // Restore DPR transform
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr,0,0,dpr,0,0);

  ctx.globalAlpha = 1;

  hearts.forEach(h => {
    h.vy += h.g;
    h.x += h.vx;
    h.y += h.vy;
    h.r += h.vr;
    h.a -= 0.012;

    ctx.save();
    ctx.globalAlpha = Math.max(0, h.a);
    ctx.translate(h.x, h.y);
    ctx.rotate(h.r);
    ctx.fillStyle = (h.tint < 0.7) ? "#ff5a86" : "#ffd0de";
    drawHeart(0, 0, h.s);
    ctx.restore();
  });

  hearts = hearts.filter(h => h.a > 0 && h.y < window.innerHeight + 80);

  if (hearts.length){
    raf = requestAnimationFrame(tick);
  } else {
    // extra final clear to ensure nothing remains
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    raf = null;
  }
}

function drawHeart(x,y,s){
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x, y - s, x - s, y - s/2, x, y + s);
  ctx.bezierCurveTo(x + s, y - s/2, x, y - s, x, y);
  ctx.closePath();
  ctx.fill();
}
