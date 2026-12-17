(() => {
  const lab = document.querySelector("[data-gradient-lab]");
  if (!lab) return;
  const canvas = lab.querySelector("[data-lab-canvas]");
  const ctx = canvas.getContext("2d");
  const lr = lab.querySelector("[data-lab-lr]");
  const delay = lab.querySelector("[data-lab-delay]");
  const workers = lab.querySelector("[data-lab-workers]");
  const lrValue = lab.querySelector("[data-lab-lr-value]");
  const delayValue = lab.querySelector("[data-lab-delay-value]");
  const workersValue = lab.querySelector("[data-lab-workers-value]");
  const result = lab.querySelector("[data-lab-result]");
  const status = lab.querySelector("[data-lab-status]");
  const root = document.documentElement;
  const colors = () => ({
    ink: getComputedStyle(root).getPropertyValue("--ink").trim(),
    muted: getComputedStyle(root).getPropertyValue("--muted").trim(),
    line: getComputedStyle(root).getPropertyValue("--line").trim(),
    accent: getComputedStyle(root).getPropertyValue("--accent").trim(),
    paper: getComputedStyle(root).getPropertyValue("--paper").trim()
  });
  const gradient = (p) => ({x: p.x, y: 10 * p.y});
  const loss = (p) => .5 * (p.x * p.x + 10 * p.y * p.y);
  const copy = (p) => ({x: p.x, y: p.y});
  const takeStep = (p, g, scale) => ({x: p.x - Number(lr.value) * g.x * scale, y: p.y - Number(lr.value) * g.y * scale});
  const syncPath = (rounds) => {
    let p = {x: 3, y: 2};
    const path = [copy(p)];
    for (let i = 0; i < rounds; i++) { p = takeStep(p, gradient(p), 1); path.push(copy(p)); }
    return path;
  };
  const asyncPath = (rounds) => {
    let p = {x: 3, y: 2};
    const history = [copy(p)];
    const path = [copy(p)];
    const n = Number(workers.value);
    const d = Number(delay.value);
    for (let r = 0; r < rounds; r++) {
      for (let k = 0; k < n; k++) {
        const index = Math.max(0, history.length - 1 - d - (k % (d + 1 || 1)));
        p = takeStep(p, gradient(history[index]), 1 / n);
        history.push(copy(p));
        path.push(copy(p));
      }
    }
    return path;
  };
  const draw = () => {
    const c = colors();
    const width = canvas.width, height = canvas.height, pad = 50;
    const scale = Math.min((width - 2 * pad) / 8, (height - 2 * pad) / 6);
    const ox = width / 2, oy = height / 2;
    const sx = (x) => ox + x * scale, sy = (y) => oy - y * scale;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = c.paper; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = c.line; ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(sx(i), pad); ctx.lineTo(sx(i), height - pad); ctx.stroke(); }
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(pad, sy(i)); ctx.lineTo(width - pad, sy(i)); ctx.stroke(); }
    ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(pad, oy); ctx.lineTo(width - pad, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, pad); ctx.lineTo(ox, height - pad); ctx.stroke();
    for (let r = 1; r <= 5; r++) { ctx.beginPath(); ctx.ellipse(ox, oy, r * scale * .9, r * scale * .9 / Math.sqrt(10), 0, 0, Math.PI * 2); ctx.strokeStyle = c.line; ctx.stroke(); }
    const drawPath = (path, color) => {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 2.3;
      path.forEach((p, i) => i ? ctx.lineTo(sx(p.x), sy(p.y)) : ctx.moveTo(sx(p.x), sy(p.y)));
      ctx.stroke();
      const last = path[path.length - 1];
      ctx.beginPath(); ctx.fillStyle = color; ctx.arc(sx(last.x), sy(last.y), 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = c.paper; ctx.arc(sx(path[0].x), sy(path[0].y), 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
    };
    const sync = syncPath(55), asyncResult = asyncPath(55);
    drawPath(sync, c.ink); drawPath(asyncResult, c.accent);
    ctx.fillStyle = c.muted; ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("start", sx(3) - 18, sy(2) - 12);
    const finalLoss = loss(asyncResult[asyncResult.length - 1]);
    result.textContent = "async final loss " + (Number.isFinite(finalLoss) ? finalLoss.toExponential(1) : "diverged");
    status.textContent = "last run · " + delay.value + " update delay";
  };
  const update = () => {
    lrValue.textContent = Number(lr.value).toFixed(3);
    delayValue.textContent = delay.value + " update" + (delay.value === "1" ? "" : "s");
    workersValue.textContent = workers.value;
    draw();
  };
  [lr, delay, workers].forEach((input) => input.addEventListener("input", update));
  lab.querySelector("[data-lab-run]").addEventListener("click", draw);
  document.addEventListener("click", (event) => { if (event.target.closest(".theme")) setTimeout(draw, 0); });
  update();
})();
