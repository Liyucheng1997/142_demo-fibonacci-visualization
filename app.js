const canvas = document.querySelector("#fibonacciCanvas");
const ctx = canvas.getContext("2d");
const termsRange = document.querySelector("#termsRange");
const termsValue = document.querySelector("#termsValue");
const currentTerm = document.querySelector("#currentTerm");
const ratioValue = document.querySelector("#ratioValue");
const sequenceList = document.querySelector("#sequenceList");
const modeGrid = document.querySelector("#modeGrid");
const modeLabel = document.querySelector("#modeLabel");

const modeNames = {
  spiral: "黄金螺旋",
  sunflower: "向日葵花序",
  shell: "贝壳曲线",
  branch: "枝叶分形",
};

const colors = {
  ink: "#17211e",
  muted: "#66706a",
  teal: "#0f766e",
  coral: "#cf5c45",
  gold: "#c89428",
  leaf: "#4f7f45",
  blue: "#315f8c",
  cream: "#fff8e8",
};

let activeMode = "spiral";
let termCount = Number(termsRange.value);
let animationFrame = 0;
let t = 0;

function fibonacci(count) {
  const values = [1, 1];
  while (values.length < count) {
    values.push(values.at(-1) + values.at(-2));
  }
  return values.slice(0, count);
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function clearCanvas() {
  const { width, height } = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, width, height);
}

function drawGrid() {
  const { width, height } = canvas.getBoundingClientRect();
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLabel(text, x, y, color = colors.ink) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = "700 13px Microsoft YaHei, sans-serif";
  ctx.fillText(text, x, y);
  ctx.restore();
}

function roundedRect(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function layoutSquares(values, maxWidth, maxHeight) {
  const dirs = [
    { x: 1, y: 0 },
    { x: 0, y: -1 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
  ];
  const squares = [{ x: 0, y: 0, size: 1, dir: 0 }];
  let x = 1;
  let y = 0;

  for (let i = 1; i < values.length; i += 1) {
    const size = values[i];
    const prev = squares[i - 1];
    const dir = dirs[(i - 1) % 4];
    if (dir.x === 1) {
      x = prev.x + prev.size;
      y = prev.y + prev.size - size;
    } else if (dir.y === -1) {
      x = prev.x + prev.size - size;
      y = prev.y - size;
    } else if (dir.x === -1) {
      x = prev.x - size;
      y = prev.y;
    } else {
      x = prev.x;
      y = prev.y + prev.size;
    }
    squares.push({ x, y, size, dir: i % 4 });
  }

  const minX = Math.min(...squares.map((sq) => sq.x));
  const minY = Math.min(...squares.map((sq) => sq.y));
  const maxX = Math.max(...squares.map((sq) => sq.x + sq.size));
  const maxY = Math.max(...squares.map((sq) => sq.y + sq.size));
  const scale = Math.min(maxWidth / (maxX - minX), maxHeight / (maxY - minY));

  return squares.map((sq) => ({
    ...sq,
    x: (sq.x - minX) * scale,
    y: (sq.y - minY) * scale,
    size: sq.size * scale,
  }));
}

function drawSpiral(values, progress) {
  const { width, height } = canvas.getBoundingClientRect();
  const margin = Math.min(width, height) * 0.09;
  const squares = layoutSquares(values, width - margin * 2, height - margin * 2);
  const bounds = {
    maxX: Math.max(...squares.map((sq) => sq.x + sq.size)),
    maxY: Math.max(...squares.map((sq) => sq.y + sq.size)),
  };
  const ox = (width - bounds.maxX) / 2;
  const oy = (height - bounds.maxY) / 2;
  const palette = ["#e7efe0", "#f7efd9", "#fbebe5", "#e4f0ed", "#edf0f5"];

  ctx.save();
  squares.forEach((sq, index) => {
    const appear = Math.max(0, Math.min(1, progress * values.length - index));
    if (appear <= 0) return;
    ctx.globalAlpha = 0.26 + appear * 0.54;
    ctx.fillStyle = palette[index % palette.length];
    ctx.strokeStyle = "rgba(23, 33, 30, 0.28)";
    ctx.lineWidth = 1.2;
    roundedRect(ox + sq.x, oy + sq.y, sq.size, sq.size, 2);
    ctx.fill();
    ctx.stroke();
    if (sq.size > 34) {
      drawLabel(String(values[index]), ox + sq.x + 10, oy + sq.y + 21, colors.muted);
    }
  });

  ctx.globalAlpha = 1;
  ctx.strokeStyle = colors.coral;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  squares.forEach((sq, index) => {
    if (index > progress * values.length) return;
    const x = ox + sq.x;
    const y = oy + sq.y;
    const s = sq.size;
    const dir = index % 4;
    const startAngles = [Math.PI, Math.PI * 1.5, 0, Math.PI * 0.5];
    const centers = [
      [x + s, y + s],
      [x, y + s],
      [x, y],
      [x + s, y],
    ];
    const [cx, cy] = centers[dir];
    ctx.arc(cx, cy, s, startAngles[dir], startAngles[dir] + Math.PI / 2);
  });
  ctx.stroke();

  ctx.globalAlpha = 0.78;
  ctx.fillStyle = colors.ink;
  ctx.font = "800 18px Microsoft YaHei, sans-serif";
  ctx.fillText("F(n)=F(n-1)+F(n-2)", margin, height - margin * 0.7);
  ctx.restore();
}

function drawSunflower(values, progress) {
  const { width, height } = canvas.getBoundingClientRect();
  const cx = width / 2;
  const cy = height / 2;
  const maxSeeds = Math.min(900, values.at(-1) * 5);
  const visibleSeeds = Math.floor(maxSeeds * (0.35 + progress * 0.65));
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const radiusScale = Math.min(width, height) * 0.018;

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < visibleSeeds; i += 1) {
    const angle = i * goldenAngle + t * 0.12;
    const radius = radiusScale * Math.sqrt(i);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const seedSize = Math.max(2.2, Math.min(6, radiusScale * 0.5));
    const hue = i % 5;
    ctx.fillStyle = hue < 2 ? colors.gold : hue === 2 ? colors.leaf : colors.coral;
    ctx.globalAlpha = 0.72 + Math.sin(i * 0.21 + t) * 0.12;
    ctx.beginPath();
    ctx.ellipse(x, y, seedSize * 1.25, seedSize * 0.78, angle, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(23, 33, 30, 0.22)";
  ctx.lineWidth = 1;
  values.slice(2).forEach((value, index) => {
    const r = radiusScale * Math.sqrt(value * 5);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    if (index % 2 === 0) {
      ctx.fillStyle = colors.muted;
      ctx.font = "700 12px Microsoft YaHei, sans-serif";
      ctx.fillText(String(value), r + 5, 4);
    }
  });
  ctx.restore();

  drawLabel("黄金角 137.5° 让新种子落在最少遮挡的位置", 28, height - 32, colors.ink);
}

function drawShell(values, progress) {
  const { width, height } = canvas.getBoundingClientRect();
  const cx = width * 0.45;
  const cy = height * 0.55;
  const maxTheta = Math.PI * 2.8 * progress + Math.PI * 0.2;
  const scale = Math.min(width, height) * 0.035;
  const phi = (1 + Math.sqrt(5)) / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.28);

  for (let band = 0; band < 9; band += 1) {
    ctx.beginPath();
    for (let i = 0; i <= 360; i += 1) {
      const theta = (i / 360) * maxTheta;
      const radius = scale * Math.pow(phi, theta / (Math.PI * 2)) * (1 + band * 0.085);
      const x = Math.cos(theta) * radius;
      const y = Math.sin(theta) * radius * 0.78;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = band % 3 === 0 ? colors.coral : band % 3 === 1 ? colors.gold : colors.teal;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 8 - band * 0.42;
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  values.forEach((value, index) => {
    const theta = index * 0.62;
    const radius = scale * Math.pow(phi, theta / (Math.PI * 2));
    ctx.fillStyle = index % 2 ? colors.coral : colors.gold;
    ctx.beginPath();
    ctx.arc(Math.cos(theta) * radius, Math.sin(theta) * radius * 0.78, 3 + index * 0.45, 0, Math.PI * 2);
    ctx.fill();
    if (index > 2 && index % 3 === 0) {
      ctx.fillStyle = colors.ink;
      ctx.font = "700 12px Microsoft YaHei, sans-serif";
      ctx.fillText(String(value), Math.cos(theta) * radius + 7, Math.sin(theta) * radius * 0.78);
    }
  });
  ctx.restore();

  drawLabel("尺度扩大，形状保持，曲线便有了贝壳般的连续性", 28, height - 32, colors.ink);
}

function drawBranch(values, progress) {
  const { width, height } = canvas.getBoundingClientRect();
  const startX = width * 0.5;
  const startY = height * 0.9;
  const maxDepth = Math.min(11, values.length - 2);
  const visibleDepth = Math.max(3, Math.floor(maxDepth * progress) + 2);

  ctx.save();
  ctx.lineCap = "round";

  function branch(x, y, length, angle, depth) {
    if (depth <= 0) return;
    const endX = x + Math.cos(angle) * length;
    const endY = y + Math.sin(angle) * length;
    const weight = Math.max(1, depth * 0.9);
    ctx.strokeStyle = depth > 3 ? colors.teal : depth > 1 ? colors.leaf : colors.gold;
    ctx.lineWidth = weight;
    ctx.globalAlpha = 0.42 + depth / visibleDepth / 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    if (depth <= 2) {
      ctx.fillStyle = depth % 2 ? colors.coral : colors.gold;
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.ellipse(endX, endY, 6, 10, angle, 0, Math.PI * 2);
      ctx.fill();
    }

    const ratio = values[Math.max(1, depth - 1)] / values[Math.max(2, depth)];
    const spread = 0.45 + ratio * 0.42;
    branch(endX, endY, length * 0.67, angle - spread, depth - 1);
    branch(endX, endY, length * 0.72, angle + spread * 0.78, depth - 1);
  }

  branch(startX, startY, Math.min(width, height) * 0.19, -Math.PI / 2, visibleDepth);
  ctx.restore();

  drawLabel("分枝并不等于公式本身，但递推比例能生成自然的层级节奏", 28, height - 32, colors.ink);
}

function renderSequence(values) {
  sequenceList.innerHTML = values.map((value) => `<span>${value}</span>`).join("");
}

function updateMetrics(values) {
  termsValue.textContent = String(termCount);
  currentTerm.textContent = String(values.at(-1));
  ratioValue.textContent = (values.at(-1) / values.at(-2)).toFixed(3);
  modeLabel.textContent = modeNames[activeMode];
}

function draw() {
  const values = fibonacci(termCount);
  const progress = 0.72 + Math.sin(t * 0.65) * 0.28;
  clearCanvas();
  drawGrid();

  if (activeMode === "spiral") drawSpiral(values, progress);
  if (activeMode === "sunflower") drawSunflower(values, progress);
  if (activeMode === "shell") drawShell(values, progress);
  if (activeMode === "branch") drawBranch(values, progress);

  t += 0.012;
  animationFrame = requestAnimationFrame(draw);
}

function sync() {
  const values = fibonacci(termCount);
  renderSequence(values);
  updateMetrics(values);
}

termsRange.addEventListener("input", (event) => {
  termCount = Number(event.target.value);
  sync();
});

modeGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-mode]");
  if (!button) return;
  activeMode = button.dataset.mode;
  modeGrid.querySelectorAll("button").forEach((item) => {
    const selected = item === button;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  sync();
});

window.addEventListener("resize", () => {
  resizeCanvas();
  sync();
});

resizeCanvas();
sync();
draw();

window.addEventListener("beforeunload", () => {
  cancelAnimationFrame(animationFrame);
});
