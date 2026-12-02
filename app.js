// Packed Bed Pressure Drop & Flow Regime Simulator (Ergun & Reynolds)

const state = {
  u0: 0.60,
  dp_mm: 5.0,
  eps: 0.40,
  L: 2.0,
  phi: 0.85,
  rho: 1.2,
  mu: 0.000018,
  regime: "Transitional"
};

const bedCanvas = document.getElementById("bedCanvas");
const bedCtx = bedCanvas.getContext("2d");
const chartCanvas = document.getElementById("chartCanvas");
const chartCtx = chartCanvas.getContext("2d");

function bindPair(sliderId, numId, key) {
  const slider = document.getElementById(sliderId);
  const num = document.getElementById(numId);

  slider.addEventListener("input", () => {
    state[key] = parseFloat(slider.value);
    num.value = slider.value;
    updateSimulation();
  });

  num.addEventListener("input", () => {
    const val = parseFloat(num.value);
    if (!isNaN(val) && val > 0) {
      state[key] = val;
      slider.value = val;
      updateSimulation();
    }
  });
}

bindPair("u0-slider", "u0-num", "u0");
bindPair("dp-slider", "dp-num", "dp_mm");
bindPair("eps-slider", "eps-num", "eps");
bindPair("L-slider", "L-num", "L");
bindPair("phi-slider", "phi-num", "phi");

const rhoInput = document.getElementById("rho-num");
const muInput = document.getElementById("mu-num");

rhoInput.addEventListener("input", () => {
  const v = parseFloat(rhoInput.value);
  if (!isNaN(v) && v > 0) {
    state.rho = v;
    setActivePreset("custom");
    updateSimulation();
  }
});

muInput.addEventListener("input", () => {
  const v = parseFloat(muInput.value);
  if (!isNaN(v) && v > 0) {
    state.mu = v;
    setActivePreset("custom");
    updateSimulation();
  }
});

function setActivePreset(type) {
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.fluid === type);
  });
}

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const type = btn.dataset.fluid;
    setActivePreset(type);
    if (type === "air") {
      state.rho = 1.2;
      state.mu = 0.000018;
      rhoInput.value = "1.2";
      muInput.value = "0.000018";
    } else if (type === "water") {
      state.rho = 997.0;
      state.mu = 0.00089;
      rhoInput.value = "997.0";
      muInput.value = "0.00089";
    }
    updateSimulation();
  });
});

function computeErgun(u0, dp_mm, eps, L, phi, rho, mu) {
  const dp = dp_mm / 1000.0;
  const viscous = L * (150.0 * Math.pow(1 - eps, 2) / Math.pow(eps, 3)) * ((mu * u0) / Math.pow(phi * dp, 2));
  const inertial = L * (1.75 * (1 - eps) / Math.pow(eps, 3)) * ((rho * u0 * u0) / (phi * dp));
  const total = viscous + inertial;
  const rep = (rho * u0 * dp) / (mu * (1 - eps));
  return { viscous, inertial, total, rep, dp };
}

let particles = [];
function regeneratePacking() {
  particles = [];
  const colX = 36, colY = 34, colW = 148, colH = 252;
  const r = Math.max(4, Math.min(16, state.dp_mm * 0.72));
  const targetArea = colW * colH * (1 - state.eps) * 0.78;
  const count = Math.min(260, Math.max(18, Math.floor(targetArea / (Math.PI * r * r))));

  let seed = 1337;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  for (let i = 0; i < count; i++) {
    particles.push({
      x: colX + r + rand() * (colW - 2 * r),
      y: colY + r + rand() * (colH - 2 * r),
      r
    });
  }
}

const tracers = Array.from({ length: 28 }, (_, i) => ({
  x: 42 + ((i * 37) % 136),
  y: 36 + ((i * 53) % 248),
  phase: i * 0.4
}));

function updateSimulation() {
  const res = computeErgun(state.u0, state.dp_mm, state.eps, state.L, state.phi, state.rho, state.mu);

  document.getElementById("dp-kpa").textContent = `${(res.total / 1000).toFixed(3)} kPa`;
  document.getElementById("dp-pa").textContent = `${res.total.toFixed(1)} Pa`;
  document.getElementById("dp-grad").textContent = `${(res.total / state.L / 1000).toFixed(3)} kPa/m`;

  const viscPct = res.total > 0 ? (100 * res.viscous) / res.total : 0;
  const inerPct = res.total > 0 ? (100 * res.inertial) / res.total : 0;

  document.getElementById("visc-val").textContent = `${res.viscous.toFixed(1)} Pa (${viscPct.toFixed(0)}%)`;
  document.getElementById("iner-val").textContent = `${res.inertial.toFixed(1)} Pa (${inerPct.toFixed(0)}%)`;
  document.getElementById("visc-pct").textContent = `${viscPct.toFixed(1)}%`;
  document.getElementById("iner-pct").textContent = `${inerPct.toFixed(1)}%`;
  document.getElementById("visc-bar").style.width = `${viscPct}%`;
  document.getElementById("iner-bar").style.width = `${inerPct}%`;
  document.getElementById("rep-value").textContent = res.rep.toFixed(1);

  const badge = document.getElementById("regime-badge");
  const regimeExp = document.getElementById("regime-explanation");
  badge.className = "badge";

  if (res.rep < 10) {
    state.regime = "Laminar";
    badge.classList.add("badge-laminar");
    badge.textContent = "Laminar Flow (Rep < 10)";
    regimeExp.textContent = `Since Re_p = ${res.rep.toFixed(2)} < 10, flow regime is Laminar (viscous forces dominate).`;
  } else if (res.rep <= 1000) {
    state.regime = "Transitional";
    badge.classList.add("badge-transitional");
    badge.textContent = "Transitional Flow";
    regimeExp.textContent = `Since 10 <= Re_p (${res.rep.toFixed(2)}) <= 1000, flow regime is Transitional (both viscous and inertial terms matter).`;
  } else {
    state.regime = "Turbulent";
    badge.classList.add("badge-turbulent");
    badge.textContent = "Turbulent Flow (Rep > 1000)";
    regimeExp.textContent = `Since Re_p = ${res.rep.toFixed(2)} > 1000, flow regime is Turbulent (inertial forces dominate).`;
  }

  document.getElementById("rep-substitution").textContent =
    `Re_p = (${state.rho} × ${state.u0} × ${res.dp.toExponential(3)}) / (${state.mu.toExponential(2)} × (1 - ${state.eps})) = ${res.rep.toFixed(2)}`;

  document.getElementById("ergun-substitution").textContent =
    `ΔP = ${state.L} × [150 × (1 - ${state.eps})² / ${state.eps}³ × (${state.mu.toExponential(2)} × ${state.u0}) / (${state.phi} × ${res.dp.toExponential(3)})² ` +
    `+ 1.75 × (1 - ${state.eps}) / ${state.eps}³ × (${state.rho} × ${state.u0}²) / (${state.phi} × ${res.dp.toExponential(3)})] = ${res.total.toFixed(1)} Pa (${(res.total / 1000).toFixed(3)} kPa)`;

  regeneratePacking();
  drawChart();
}

function drawChart() {
  const w = chartCanvas.width;
  const h = chartCanvas.height;
  chartCtx.clearRect(0, 0, w, h);

  const padL = 46, padR = 14, padT = 14, padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const uMax = Math.max(2.0, state.u0 * 1.4);
  const steps = 60;
  const points = [];
  let yMax = 0.01;

  for (let i = 0; i <= steps; i++) {
    const u = (uMax * i) / steps;
    const { total } = computeErgun(u, state.dp_mm, state.eps, state.L, state.phi, state.rho, state.mu);
    const kpa = total / 1000;
    if (kpa > yMax) yMax = kpa;
    points.push({ u, kpa });
  }

  chartCtx.strokeStyle = "#334155";
  chartCtx.lineWidth = 1;
  chartCtx.beginPath();
  chartCtx.moveTo(padL, padT);
  chartCtx.lineTo(padL, padT + plotH);
  chartCtx.lineTo(padL + plotW, padT + plotH);
  chartCtx.stroke();

  chartCtx.fillStyle = "#94a3b8";
  chartCtx.font = "11px sans-serif";
  chartCtx.fillText(`${yMax.toFixed(2)} kPa`, 4, padT + 10);
  chartCtx.fillText("0", 26, padT + plotH);
  chartCtx.fillText("0 m/s", padL, h - 8);
  chartCtx.fillText(`${uMax.toFixed(1)} m/s`, w - 52, h - 8);

  chartCtx.strokeStyle = "#38bdf8";
  chartCtx.lineWidth = 2.4;
  chartCtx.beginPath();
  points.forEach((pt, idx) => {
    const x = padL + (pt.u / uMax) * plotW;
    const y = padT + plotH - (pt.kpa / yMax) * plotH;
    if (idx === 0) chartCtx.moveTo(x, y);
    else chartCtx.lineTo(x, y);
  });
  chartCtx.stroke();

  const cur = computeErgun(state.u0, state.dp_mm, state.eps, state.L, state.phi, state.rho, state.mu).total / 1000;
  const cx = padL + (state.u0 / uMax) * plotW;
  const cy = padT + plotH - (cur / yMax) * plotH;

  chartCtx.fillStyle = "#ef4444";
  chartCtx.beginPath();
  chartCtx.arc(cx, cy, 5, 0, Math.PI * 2);
  chartCtx.fill();
}

function animateBed(time) {
  const w = bedCanvas.width;
  const h = bedCanvas.height;
  bedCtx.clearRect(0, 0, w, h);

  const colX = 36, colY = 34, colW = 148, colH = 252;

  const grad = bedCtx.createLinearGradient(0, colY + colH, 0, colY);
  grad.addColorStop(0, "rgba(239, 68, 68, 0.25)");
  grad.addColorStop(1, "rgba(56, 189, 248, 0.12)");
  bedCtx.fillStyle = grad;
  bedCtx.fillRect(colX, colY, colW, colH);

  bedCtx.strokeStyle = "#64748b";
  bedCtx.lineWidth = 2.5;
  bedCtx.strokeRect(colX, colY, colW, colH);

  bedCtx.fillStyle = "#94a3b8";
  bedCtx.font = "11px sans-serif";
  bedCtx.fillText(`L=${state.L.toFixed(1)}m`, 2, colY + colH / 2);

  particles.forEach((p) => {
    bedCtx.fillStyle = "#d97706";
    bedCtx.strokeStyle = "#78350f";
    bedCtx.lineWidth = 1;
    bedCtx.beginPath();
    bedCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    bedCtx.fill();
    bedCtx.stroke();
  });

  const speed = Math.min(5.5, 0.5 + state.u0 * 2.2);
  const jitter = state.regime === "Turbulent" ? 2.4 : state.regime === "Transitional" ? 1.1 : 0.2;

  bedCtx.fillStyle = "#38bdf8";
  tracers.forEach((t) => {
    t.y -= speed;
    if (t.y < colY + 4) t.y = colY + colH - 4;
    const wx = t.x + Math.sin(time * 0.01 + t.phase) * jitter;
    bedCtx.beginPath();
    bedCtx.arc(wx, t.y, 2.3, 0, Math.PI * 2);
    bedCtx.fill();
  });

  bedCtx.strokeStyle = "#38bdf8";
  bedCtx.lineWidth = 2;
  bedCtx.beginPath();
  bedCtx.moveTo(w / 2, h - 6);
  bedCtx.lineTo(w / 2, colY + colH + 4);
  bedCtx.moveTo(w / 2, colY - 4);
  bedCtx.lineTo(w / 2, 8);
  bedCtx.stroke();

  requestAnimationFrame(animateBed);
}

updateSimulation();
requestAnimationFrame(animateBed);
