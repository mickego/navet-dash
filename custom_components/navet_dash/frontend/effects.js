// Bakgrundseffekter på en canvas bakom korten.
export class Effects {
  constructor(canvas, host) { this.c = canvas; this.host = host; this.raf = 0; this.kind = "none"; }
  start(kind, colors, amount = 1, speed = 1) {
    this.stop();
    this.kind = kind; this.colors = colors; this.amount = amount; this.speed = speed; this.clock = 0; this.burst = null;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (kind === "none" || reduced) return;
    this.parts = Array.from({ length: Math.round(({ matrix: 50, meteors: 6, fog: 12, hearts: 30 }[kind] || 60) * amount) || 1 }, () => this.make(true));
    let last = 0;
    const loop = (t) => {
      this.raf = requestAnimationFrame(loop);
      if (t - last < 40 || document.hidden) return; // ca 25 bilder/s räcker
      this.clock += Math.min(80, t - last) * this.speed; last = t; this.draw(this.clock);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.c.getContext("2d")?.clearRect(0, 0, this.c.width, this.c.height);
  }
  make(anywhere) {
    const up = ["embers", "bubbles", "hearts"].includes(this.kind);
    return { x: Math.random(), y: anywhere ? Math.random() : up ? 1.05 : -0.05,
      r: 1 + Math.random() * 3, v: 0.002 + Math.random() * 0.006, p: Math.random() * 6.28, i: Math.floor(Math.random() * 3) };
  }
  draw(t) {
    const w = (this.c.width = this.host.clientWidth), ht = (this.c.height = this.host.clientHeight);
    const g = this.c.getContext("2d"), k = this.kind, col = [this.colors.accent, this.colors.accent2, "#ffffff"];
    if (this.scene(g, k, col, w, ht, t)) { g.globalAlpha = 1; return; }
    this.parts.forEach((p, n) => {
      const up = ["embers", "bubbles", "hearts"].includes(k);
      if (!["stars", "fireflies", "fog"].includes(k)) p.y += (up ? -1 : 1) * p.v * this.speed * (k === "rain" || k === "matrix" ? 3 : 1);
      if (p.y > 1.08 || p.y < -0.08) Object.assign(p, this.make(false));
      const x = p.x * w + (["snow", "leaves", "confetti", "hearts", "petals"].includes(k) ? Math.sin(t / 900 + p.p) * 18 : 0);
      const y = p.y * ht;
      g.globalAlpha = 0.65;
      g.fillStyle = g.strokeStyle = col[p.i];
      if (k === "rain") { g.fillRect(x, y, 1, 12 + p.r * 4); }
      else if (k === "matrix") { g.font = "16px monospace"; for (let j = 0; j < 6; j++) { g.globalAlpha = 0.45 - j * 0.07; g.fillText(String.fromCharCode(48 + ((n + j + (t / 150 | 0)) % 42)), x, y - j * 16); } }
      else if (k === "hearts") { const r = p.r * 2.5; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.6, y - r * 1.8, x, y - r * 0.5); g.bezierCurveTo(x + r * 0.6, y - r * 1.8, x + r * 2, y - r * 0.4, x, y + r); g.fill(); }
      else if (k === "petals") { g.fillStyle = ["#ffb7d5", "#ffd9e8", "#ff9cc2"][p.i]; g.beginPath(); g.ellipse(x, y, p.r * 2.6, p.r * 1.3, t / 700 + p.p, 0, 6.3); g.fill(); }
      else if (k === "meteors") { p.x -= p.v * this.speed * 2; p.y += p.v * this.speed * 2; if (p.x < -0.1) p.x += 1.2; const tail = g.createLinearGradient(x, y, x + 70, y - 70); tail.addColorStop(0, col[p.i]); tail.addColorStop(1, "transparent"); g.strokeStyle = tail; g.lineWidth = p.r; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y - 70); g.stroke(); }
      else if (k === "fog") { const r = 90 + p.r * 45, fx = ((p.x + t / 90000 * (1 + p.i)) % 1.3 - 0.15) * w; const soft = g.createRadialGradient(fx, y, 0, fx, y, r); soft.addColorStop(0, "#ffffff22"); soft.addColorStop(1, "#ffffff00"); g.fillStyle = soft; g.fillRect(fx - r, y - r, r * 2, r * 2); }
      else if (k === "confetti") { g.save(); g.translate(x, y); g.rotate(t / 500 + p.p); g.fillRect(-3, -2, 7, 4); g.restore(); }
      else if (k === "leaves") { g.beginPath(); g.ellipse(x, y, p.r * 3, p.r * 1.4, t / 900 + p.p, 0, 6.3); g.fill(); }
      else {
        if (k === "stars") g.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t / 900 + p.p));
        if (k === "fireflies") { p.x += Math.sin(t / 1500 + p.p) * 0.0008; p.y += Math.cos(t / 1700 + p.p) * 0.0008; g.globalAlpha = Math.abs(Math.sin(t / 700 + p.p)); g.fillStyle = "#ffe56b"; }
        if (k === "snow") g.fillStyle = "#ffffff";
        g.beginPath(); g.arc(x, y, k === "bubbles" ? p.r * 2.5 : p.r, 0, 6.3);
        if (k === "bubbles") g.stroke(); else g.fill();
      }
    });
    g.globalAlpha = 1;
  }
  // Effekter som ritar hela ytan i stället för enskilda partiklar.
  scene(g, k, col, w, h, t) {
    if (k === "aurora" || k === "waves") {
      const bands = k === "aurora" ? [[0.15, col[0]], [0.28, col[1]], [0.4, col[0]]] : [[0.82, col[0]], [0.87, col[1]], [0.92, col[0]]];
      bands.forEach(([base, color], i) => {
        g.beginPath();
        for (let x = 0; x <= w + 20; x += 20) {
          const y = h * base + Math.sin(x / 140 + t / (1400 + i * 300) + i * 2) * 28 * this.amount;
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.globalAlpha = k === "aurora" ? 0.16 : 0.22;
        if (k === "aurora") { g.lineWidth = 60 * this.amount; g.strokeStyle = color; g.stroke(); }
        else { g.lineTo(w, h); g.lineTo(0, h); g.fillStyle = color; g.fill(); }
      });
      return true;
    }
    if (k === "grid") {
      g.strokeStyle = col[0]; g.globalAlpha = 0.35; g.lineWidth = 1;
      const top = h * 0.6, step = 60 / this.amount;
      for (let x = -w; x <= w * 2; x += step) { g.beginPath(); g.moveTo(w / 2 + (x - w / 2) * 0.2, top); g.lineTo(x * 1.6 - w * 0.3, h); g.stroke(); }
      for (let i = 0; i < 10; i++) { const f = ((i + (t / 900) % 1) / 10) ** 2; g.beginPath(); g.moveTo(0, top + f * (h - top)); g.lineTo(w, top + f * (h - top)); g.stroke(); }
      return true;
    }
    if (k === "scanlines") {
      g.fillStyle = col[0]; g.globalAlpha = 0.07;
      for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1);
      g.globalAlpha = 0.12; g.fillRect(0, (t / 8) % h, w, 60 * this.amount);
      return true;
    }
    if (k === "lightning") {
      // Sällsynta och svaga blixtar (högst en var femte sekund).
      const now = performance.now();
      if (!this.burst || now - this.burst.at > this.burst.wait) this.burst = { at: now, wait: 5000 + Math.random() * 6000 / this.amount, x: Math.random() };
      const age = now - this.burst.at;
      if (age < 300) {
        g.globalAlpha = 0.5 * (1 - age / 300); g.strokeStyle = col[0]; g.lineWidth = 3; g.beginPath();
        let x = this.burst.x * w; g.moveTo(x, 0);
        for (let y = 40; y < h * 0.7; y += 40) { x += Math.sin(y * 7 + this.burst.at) * 35; g.lineTo(x, y); }
        g.stroke();
      }
      return true;
    }
    if (k === "fireworks") {
      if (!this.burst || t - this.burst.at > 1800 / this.amount) this.burst = { at: t, x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.4, c: Math.floor(Math.random() * 2) };
      const age = (t - this.burst.at) / 1500;
      if (age < 1) for (let i = 0; i < 36; i++) {
        const a = (i / 36) * 6.283, d = Math.sqrt(age) * (i % 2 ? 130 : 80);
        g.globalAlpha = 1 - age; g.fillStyle = col[this.burst.c];
        g.beginPath(); g.arc(this.burst.x * w + Math.cos(a) * d, this.burst.y * h + Math.sin(a) * d + age * age * 60, 2.5, 0, 6.3); g.fill();
      }
      return true;
    }
    return false;
  }
}
