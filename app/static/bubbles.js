// Change 15 — White bubbles, like Takuya Oshima's site.
// Dozens of glowing white dots drift slowly up and sideways
// over the space background, and twinkle / fade.
// Canvas is fixed behind the content, pointer-events: none.
// Skipped entirely if the user prefers reduced motion.
//
// Change 33 — the bubbles live in their own file now.
// They used to be at the top of script.js, which only
// the home page loads (script.js expects the optimise
// form, so the About page cannot load it). That is why
// the About page never had bubbles: the code was never
// on that page. Both pages load this file instead, so
// the bubbles are the same everywhere. The size and
// brightness are the original Change 15 values —
// Change 32 made them bigger and brighter, Marcelo
// said that did not look right, so this is the
// previous version back again.
(function bubbles() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("bubbles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = 0, height = 0, dots = [];
  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.min(70, Math.floor((width * height) / 22000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 5,
      vy: -(0.08 + Math.random() * 0.25),
      vx: (Math.random() - 0.5) * 0.15,
      alpha: 0.25 + Math.random() * 0.6,
      twinkle: 0.002 + Math.random() * 0.008,
      phase: Math.random() * Math.PI * 2,
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const d of dots) {
      d.y += d.vy;
      d.x += d.vx;
      d.phase += d.twinkle;
      const a = d.alpha * (0.6 + 0.4 * Math.sin(d.phase));
      if (d.y < -10) { d.y = height + 10; d.x = Math.random() * width; }
      if (d.x < -10) d.x = width + 10;
      if (d.x > width + 10) d.x = -10;
      const glow = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 3);
      glow.addColorStop(0, `rgba(255,255,255,${a})`);
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  window.addEventListener("resize", resize);
  resize();
  draw();
})();
