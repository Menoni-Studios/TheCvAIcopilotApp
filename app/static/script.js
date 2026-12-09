// Change 15 — White bubbles, like Takuya Oshima's site.
// Dozens of glowing white dots drift slowly up and sideways
// over the space background, and twinkle / fade.
// Canvas is fixed behind the content, pointer-events: none.
// Skipped entirely if the user prefers reduced motion.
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

// Change 9 + 12 — Show the result on the page, split into two parts.
// The form used to do a normal submit, so the browser just showed
// raw JSON. Now we send it with fetch() and show the answer here.
//
// Change 12: split the AI answer into two divs:
//   1. Match analysis — score, skills, missing keywords, recommendations
//   2. Optimised CV — the polished CV itself
// The AI is asked to put "OPTIMIZED CV:" before the CV part,
// so we split the text there. If that marker is missing, we
// show everything in the CV box, so nothing is lost.

const form = document.getElementById("optimize-form");
const fileInput = document.getElementById("cv_file");
const fileSelectedEl = document.getElementById("file-selected");
const fileNameEl = document.getElementById("file-name");
const statusEl = document.getElementById("status");
const analysisSection = document.getElementById("analysis");
const analysisText = document.getElementById("analysis-text");
const resultSection = document.getElementById("result");
const resultText = document.getElementById("result-text");
const copyButton = document.getElementById("copy-button");
const downloadButton = document.getElementById("download-button");
const downloadPdfButton = document.getElementById("download-pdf-button");
const submitButton = document.getElementById("submit-button");

// Holds the last answer, split into two parts.
let lastResult = "";
let lastAnalysis = "";
let lastCv = "";

function splitResult(text) {
  // Change 15: the AI sometimes writes "OPTIMIZED CV" without a colon,
  // or with ==== lines around it, so match it flexibly:
  // "OPTIMIZED CV:", "OPTIMIZED CV", "OPTIMISED CV:", with or
  // without ==== / ---- around it, case-insensitive.
  // If that marker is missing, fall back to cutting before the
  // first CV section heading that follows an analysis heading.
  const marker = /(?:^|\n)\s*[=—-]*\s*OPTIMI[ZS]ED\s+CV\s*:?\s*[=—-]*\s*(?:\n|$)/i;
  const match = text.match(marker);
  if (match && match.index !== undefined) {
    const end = match.index + match[0].length;
    return {
      analysis: text.slice(0, match.index).trim(),
      cv: text.slice(end).trim(),
    };
  }
  const section = /\n\s*(PROFESSIONAL SUMMARY|SUMMARY|PROFESSIONAL EXPERIENCE|WORK EXPERIENCE|EDUCATION)\s*\n/i;
  const secMatch = text.match(section);
  const head = text.slice(0, secMatch ? secMatch.index : 0).toUpperCase();
  if (secMatch && /ATS MATCH SCORE|STRONGLY MATCHING SKILLS|MISSING KEYWORDS/.test(head)) {
    return {
      analysis: text.slice(0, secMatch.index).trim(),
      cv: text.slice(secMatch.index).trim(),
    };
  }
  return { analysis: "", cv: text };
}

// Change 12, fix 2: show a happy face + file name when a file is chosen.
fileInput.addEventListener("change", () => {
  const file = fileInput.files && fileInput.files[0];
  if (!file) {
    fileSelectedEl.hidden = true;
    fileSelectedEl.classList.remove("show");
    return;
  }
  fileNameEl.textContent = file.name;
  fileSelectedEl.hidden = false;
  fileSelectedEl.classList.add("show");
});

form.addEventListener("submit", async (event) => {
  // Stop the normal form submit (which would replace the page).
  event.preventDefault();

  statusEl.textContent = "Working… please wait.";
  analysisSection.hidden = true;
  resultSection.hidden = true;
  analysisText.textContent = "";
  resultText.textContent = "";
  lastResult = "";
  lastAnalysis = "";
  lastCv = "";
  submitButton.disabled = true;

  try {
    const response = await fetch("/optimize", {
      method: "POST",
      body: new FormData(form),
    });

    const data = await response.json();

    if (!response.ok) {
      // The server sends errors as {"detail": "..."} — show that text.
      statusEl.textContent = "Something went wrong: " + (data.detail || response.status);
      return;
    }

    lastResult = data.optimized_cv || "";
    const parts = splitResult(lastResult);
    lastAnalysis = parts.analysis;
    lastCv = parts.cv;

    if (lastAnalysis) {
      analysisText.textContent = lastAnalysis;
      analysisSection.hidden = false;
    }
    resultText.textContent = lastCv || lastResult;
    resultSection.hidden = false;
    statusEl.textContent = "Done — your match analysis and optimised CV are below.";
  } catch (error) {
    statusEl.textContent = "Could not reach the server. Is it still running? (" + error.message + ")";
  } finally {
    submitButton.disabled = false;
  }
});

copyButton.addEventListener("click", async () => {
  // Copy the polished CV, not the analysis.
  await navigator.clipboard.writeText(lastCv || lastResult);
  statusEl.textContent = "Copied to clipboard.";
});

downloadButton.addEventListener("click", () => {
  // Make a small text file in the browser and offer it as a download.
  const blob = new Blob([lastCv || lastResult], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "optimized-cv.txt";
  link.click();
  URL.revokeObjectURL(url);
});

downloadPdfButton.addEventListener("click", async () => {
  // Change 12, fix 3: ask the server to make a real PDF.
  // It returns a file, so we download it as optimized-cv.pdf.
  statusEl.textContent = "Making your PDF…";
  try {
    const formData = new FormData();
    formData.append("optimized_cv", lastCv || lastResult);
    const response = await fetch("/download-pdf", {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      statusEl.textContent = "Something went wrong: " + (data.detail || response.status);
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "optimized-cv.pdf";
    link.click();
    URL.revokeObjectURL(url);
    statusEl.textContent = "Done — your PDF is downloading.";
  } catch (error) {
    statusEl.textContent = "Could not make the PDF: " + error.message;
  }
});
