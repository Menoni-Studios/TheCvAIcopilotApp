// Change 15 — White bubbles, like Takuya Oshima's site.
// Dozens of glowing white dots drift slowly up and sideways
// over the space background, and twinkle / fade.
// Canvas is fixed behind the content, pointer-events: none.
// Skipped entirely if the user prefers reduced motion.
// Change 32 — Marcelo could not see the bubbles on the live
// site, so they are bigger, brighter and a little more
// numerous now: still slow and quiet, but unmistakable
// against the starfield. The reduced-motion skip stays:
// it is the correct accessibility behaviour, and visitors
// who ask their system for less motion should not get
// drifting particles.
(function bubbles() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("bubbles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = 0, height = 0, dots = [];
  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor((width * height) / 16000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 5.8,
      vy: -(0.08 + Math.random() * 0.25),
      vx: (Math.random() - 0.5) * 0.15,
      alpha: 0.45 + Math.random() * 0.55,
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
      const a = d.alpha * (0.65 + 0.35 * Math.sin(d.phase));
      if (d.y < -10) { d.y = height + 10; d.x = Math.random() * width; }
      if (d.x < -10) d.x = width + 10;
      if (d.x > width + 10) d.x = -10;
      const glow = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 4);
      glow.addColorStop(0, `rgba(255,255,255,${a})`);
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * 4, 0, Math.PI * 2);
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
const atsScoreEl = document.getElementById("ats-score");
const subscoresEl = document.getElementById("subscores");
const resultSection = document.getElementById("result");
const resultText = document.getElementById("result-text");
const copyButton = document.getElementById("copy-button");
const downloadButton = document.getElementById("download-button");
const downloadPdfButton = document.getElementById("download-pdf-button");
const downloadDocxButton = document.getElementById("download-docx-button");
const resetButton = document.getElementById("reset-button");
const submitButton = document.getElementById("submit-button");
const loadingEl = document.getElementById("loading-animation");
const loadingTextEl = document.getElementById("loading-text");
const lottiePlayerEl = document.getElementById("lottie-player");

// Change 24 — status lines in the chosen language.
// tr() asks i18n.js (loaded before this file) and falls
// back to the key itself if it is ever missing.
function tr(key) {
  if (window.CV_I18N) return window.CV_I18N.t(key);
  return key;
}

// Change 21 — Waiting animation, with rotating messages.
// Shown while the CV is being created, hidden when it is
// done or if it fails. The animation is the free LottieFiles
// "Man and robot with computers sitting together in
// workplace" by Abdul Latif, in /static/robot-animation.json.
// If the user prefers reduced motion, or the animation file
// or the lottie player fails to load, we just show the text.
let lottieAnimation = null;
let loadingTimer = null;
// Change 24 — waiting messages in the chosen language.
// CV_I18N (from i18n.js, loaded before this file) gives the
// four messages for the current language; fall back to
// English if it is ever missing.
function getLoadingMessages() {
  if (window.CV_I18N) return window.CV_I18N.loadingMessages();
  return [
    "Reading your CV…",
    "Matching it to the job…",
    "Polishing your CV…",
    "Almost there…",
  ];
}

function showLoading() {
  if (!loadingEl) return;
  loadingEl.hidden = false;
  const loadingMessages = getLoadingMessages();
  let step = 0;
  if (loadingTextEl) loadingTextEl.textContent = loadingMessages[0];
  loadingTimer = setInterval(() => {
    step = (step + 1) % loadingMessages.length;
    if (loadingTextEl) loadingTextEl.textContent = loadingMessages[step];
  }, 4000);
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !window.lottie ||
    !lottiePlayerEl
  ) {
    return;
  }
  try {
    if (!lottieAnimation) {
      lottieAnimation = window.lottie.loadAnimation({
        container: lottiePlayerEl,
        renderer: "svg",
        loop: true,
        autoplay: true,
        path: "/static/robot-animation.json",
      });
    } else {
      lottieAnimation.play();
    }
  } catch (error) {
    // No animation, just the text — the wait still works.
  }
}

function hideLoading() {
  if (loadingTimer) {
    clearInterval(loadingTimer);
    loadingTimer = null;
  }
  if (lottieAnimation) {
    try {
      lottieAnimation.stop();
    } catch (error) {
      // Ignore — the animation is only decoration.
    }
  }
  if (loadingEl) loadingEl.hidden = true;
}

// Change 32 — The overall ATS match score, big and bold
// with a 0-100 bar, at the top of the Match analysis box,
// so it is the first thing the user sees (Marcelo's
// request). parseAtsScore() reads the score back out of
// the analysis text, tolerantly: the value may sit on the
// same line as "ATS MATCH SCORE:" or on the line below
// it (the live AI writes it on the line below), with bold
// markers, as "85/100" or "85%". It anchors on the words
// ATS MATCH SCORE, so a sub-score value can never be
// picked up by mistake, and it returns null when no score
// is found — in that case nothing extra is shown and the
// page looks exactly as before.
function parseAtsScore(analysis) {
  if (!analysis) return null;
  const lines = analysis.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const clean = lines[i].replace(/\*/g, "");
    if (!/ATS\s+MATCH\s+SCORE/i.test(clean)) continue;
    // The value is on this line or the next non-blank one.
    for (let j = i; j < Math.min(lines.length, i + 3); j++) {
      const m = lines[j].match(/(\d{1,3})\s*(?:\/\s*100|%)/);
      if (m) {
        return Math.max(0, Math.min(100, parseInt(m[1], 10)));
      }
      if (j > i && lines[j].trim() !== "") break;
    }
    return null;
  }
  return null;
}

// Change 32 — draw the big score above the sub-score
// bars. Built with createElement, never innerHTML, for
// the same reason as the sub-scores: nothing from the
// AI's text can reach the page as markup. The bar carries
// the same thin 75% target line as the sub-score bars,
// and the fill is grey below the target, black at or
// above it. If parseAtsScore finds nothing, the block
// stays hidden and the page looks as before.
function renderAtsScore(analysis) {
  if (!atsScoreEl) return;
  const score = parseAtsScore(analysis);
  atsScoreEl.textContent = "";
  if (score === null) {
    atsScoreEl.hidden = true;
    return;
  }
  const label = document.createElement("p");
  label.className = "ats-score-label";
  label.textContent = tr("atsscore.title");
  const value = document.createElement("p");
  value.className = "ats-score-value";
  value.textContent = score + "/100";
  const bar = document.createElement("div");
  bar.className = "ats-score-bar";
  const fill = document.createElement("div");
  fill.className = "ats-score-fill" + (score < SUBSCORE_TARGET ? " below" : "");
  fill.style.width = score + "%";
  const target = document.createElement("div");
  target.className = "ats-score-target";
  bar.appendChild(fill);
  bar.appendChild(target);
  const note = document.createElement("p");
  note.className = "ats-score-note";
  note.textContent = tr("atsscore.note");
  atsScoreEl.appendChild(label);
  atsScoreEl.appendChild(value);
  atsScoreEl.appendChild(bar);
  atsScoreEl.appendChild(note);
  atsScoreEl.hidden = false;
}

// Change 31 — Sub-scores, Jobscan-style (competitor
// research, Tier 1 idea 1): the AI is asked to write one
// line "SUB-SCORES: Skills 82/100, Experience 90/100,
// Education 75/100, Format 88/100" in the analysis.
// parseSubScores() reads that line back out of the
// analysis text, tolerantly: any order, any of the four
// present, values on the next line or one per line, bold
// markers, extra spaces. It returns the scores it found
// in a fixed order (Skills, Experience, Education,
// Format), each clamped to 0-100, or [] when the line is
// missing — in that case nothing extra is shown and the
// page looks exactly as before.
const SUBSCORE_ORDER = ["skills", "experience", "education", "format"];
const SUBSCORE_NAMES = {
  skills: ["skills"],
  experience: ["experience"],
  education: ["education"],
  format: ["format", "formatting", "readability"],
};
const SUBSCORE_TARGET = 75;

function parseSubScores(analysis) {
  if (!analysis) return [];
  const lines = analysis.split("\n");
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/SUB[-\s]?SCORES/i.test(lines[i].replace(/\*/g, ""))) {
      start = i;
      break;
    }
  }
  if (start < 0) return [];
  // The values are usually on the same line as the header,
  // sometimes on the line below it, sometimes one per line.
  // Read the header line and the lines after it until a
  // line that is neither blank nor a score line — at most
  // six lines, so a stray "82/100" later in the analysis
  // can never be picked up by mistake.
  const parts = [];
  let seenScore = false;
  for (let i = start; i < Math.min(lines.length, start + 6); i++) {
    const line = lines[i];
    const hasScore = /\d{1,3}\s*\/\s*100/.test(line);
    if (hasScore) {
      parts.push(line);
      seenScore = true;
      continue;
    }
    if (i === start) continue; // the header line itself has no scores on it
    if (!seenScore && line.trim() === "") continue;
    break;
  }
  const found = {};
  const re = /([A-Za-z]+)(?:\s+match)?\s+(\d{1,3})\s*\/\s*100/g;
  let m;
  while ((m = re.exec(parts.join(" "))) !== null) {
    const name = m[1].toLowerCase();
    const value = Math.max(0, Math.min(100, parseInt(m[2], 10)));
    for (const key of SUBSCORE_ORDER) {
      if (SUBSCORE_NAMES[key].includes(name) && found[key] === undefined) {
        found[key] = value;
      }
    }
  }
  return SUBSCORE_ORDER
    .filter((key) => found[key] !== undefined)
    .map((key) => ({ key, value: found[key] }));
}

// Change 31 — draw the sub-score bars above the analysis
// text. Built with createElement, never innerHTML: the
// labels come from i18n.js and the numbers are parsed
// integers, so nothing from the AI's text can reach the
// page as markup. A thin line at 75% marks the target on
// every bar; bars below the target are grey instead of
// black. If parseSubScores finds nothing, the block stays
// hidden and the page looks as before.
function renderSubScores(analysis) {
  if (!subscoresEl) return;
  const scores = parseSubScores(analysis);
  subscoresEl.textContent = "";
  if (scores.length === 0) {
    subscoresEl.hidden = true;
    return;
  }
  const title = document.createElement("h3");
  title.textContent = tr("subscores.title");
  subscoresEl.appendChild(title);
  const below = scores.filter((s) => s.value < SUBSCORE_TARGET);
  scores.forEach((s) => {
    const row = document.createElement("div");
    row.className = "subscore-row";
    const label = document.createElement("span");
    label.className = "subscore-label";
    label.textContent = tr("subscores." + s.key);
    const bar = document.createElement("div");
    bar.className = "subscore-bar";
    const fill = document.createElement("div");
    fill.className =
      "subscore-fill" + (s.value < SUBSCORE_TARGET ? " below" : "");
    fill.style.width = s.value + "%";
    const target = document.createElement("div");
    target.className = "subscore-target";
    bar.appendChild(fill);
    bar.appendChild(target);
    const value = document.createElement("span");
    value.className = "subscore-value";
    value.textContent = s.value + "/100";
    row.appendChild(label);
    row.appendChild(bar);
    row.appendChild(value);
    subscoresEl.appendChild(row);
  });
  const note = document.createElement("p");
  note.className = "subscores-note";
  if (below.length === 0) {
    note.textContent = tr("subscores.all");
  } else {
    note.textContent =
      tr("subscores.below") +
      " " +
      below.map((s) => tr("subscores." + s.key)).join(", ") +
      ".";
  }
  subscoresEl.appendChild(note);
  subscoresEl.hidden = false;
}

// Holds the last answer, split into two parts.
let lastResult = "";
let lastAnalysis = "";
let lastCv = "";
// Change 26 — the AI version, kept so Reset can bring it
// back after the user edits the CV on the page.
let lastCvOriginal = "";

function splitResult(text) {
  // Change 15: the AI sometimes writes "OPTIMIZED CV" without a colon,
  // or with ==== lines around it, so match it flexibly:
  // "OPTIMIZED CV:", "OPTIMIZED CV", "OPTIMISED CV:", with or
  // without ==== / ---- around it, case-insensitive.
  // If that marker is missing, fall back to cutting before the
  // first CV section heading that follows an analysis heading.
  // Change 28: the AI also writes the marker in bold or as a
  // markdown heading — "**OPTIMIZED CV:**" or "## OPTIMIZED CV"
  // — so allow an optional ## prefix and ** around it. The old
  // pattern only allowed ==== / ---- around it, so a bold marker
  // was missed and the fallback ran instead.
  const marker = /(?:^|\n)\s*(?:#{1,3}\s*)?(?:\*\*)?\s*[=—-]*\s*OPTIMI[ZS]ED\s+CV\s*:?\s*(?:\*\*)?\s*[=—-]*\s*(?:\n|$)/i;
  const match = text.match(marker);
  if (match && match.index !== undefined) {
    const end = match.index + match[0].length;
    return {
      analysis: text.slice(0, match.index).trim(),
      cv: text.slice(end).trim(),
    };
  }
  // Change 22: the old fallback cut at the first section heading
  // and threw away everything before it — the name, job title,
  // contact line, SUMMARY and EXPERIENCE. That is how a PDF
  // could start at EDUCATION: the fallback only recognised a
  // plain heading on its own line, so "**SUMMARY**" and
  // "**PROFESSIONAL EXPERIENCE**" did not match, EDUCATION
  // was the first heading it saw, and the header was dropped
  // with everything before it. Two fixes: recognise headings
  // with **, ##, a colon or ==== around them, and walk back
  // from the first heading to keep the CV header (up to 4
  // lines: name, title, contact) that sits just above it.
  const headings = [
    "PROFESSIONAL SUMMARY", "SUMMARY", "PROFILE",
    "CAREER SUMMARY", "CAREER PROFILE", "ABOUT ME", "ABOUT",
    "PROFESSIONAL EXPERIENCE", "WORK EXPERIENCE", "EXPERIENCE",
    "WORK HISTORY", "EMPLOYMENT HISTORY", "EMPLOYMENT",
    "CAREER HISTORY", "EDUCATION", "EDUCATION AND TRAINING",
    "EDUCATION & TRAINING", "SKILLS", "TECHNICAL SKILLS", "KEY SKILLS", "CORE SKILLS",
    "LANGUAGES", "CERTIFICATES", "CERTIFICATIONS",
    "TECHNICAL CERTIFICATIONS", "PROJECTS",
  ];
  const isSectionHeading = (line) => {
    const clean = line
      .trim()
      .replace(/^#{1,3}\s*/, "")
      .replace(/^\*\*?/, "")
      .replace(/\*\*?\s*:?\s*$/, "")
      .replace(/:\s*$/, "")
      .replace(/[=—-]+\s*$/, "")
      .trim()
      .toUpperCase();
    return headings.includes(clean);
  };
  const lines = text.split("\n");
  const secIndex = lines.findIndex(isSectionHeading);
  if (secIndex < 0) return { analysis: "", cv: text };
  const head = lines.slice(0, secIndex).join("\n").toUpperCase();
  if (!/ATS MATCH SCORE|STRONGLY MATCHING SKILLS|MISSING KEYWORDS/.test(head)) {
    return { analysis: "", cv: text };
  }
  // Walk back from the first section to keep the header.
  // Change 28: do NOT stop at a blank line, and do NOT stop
  // after 4 lines. The CV header can be separated from the
  // first section by blank lines, and the summary paragraph
  // sits between the header and the experience section — the
  // old stop rules cut the name and title off when the AI
  // left a blank line between every header line. Walk all
  // the way back until a bullet or numbered line (a
  // RECOMMENDATIONS item), an analysis heading, or a
  // separator line — any of those means we have reached
  // the analysis, not the CV header.
  let start = secIndex;
  for (let j = secIndex - 1; j >= 0; j--) {
    const line = lines[j].trim();
    if (!line) continue;
    if (/^[-•*]\s/.test(line)) break;
    if (/^\d+[.)]\s/.test(line)) break;
    if (/ATS MATCH SCORE|STRONGLY MATCHING SKILLS|MISSING KEYWORDS|RECOMMENDATIONS/.test(line.toUpperCase())) break;
    if (/^[=—-]+$/.test(line)) break;
    start = j;
  }
  return {
    analysis: lines.slice(0, start).join("\n").trim(),
    cv: lines.slice(start).join("\n").trim(),
  };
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

  statusEl.textContent = tr("status.working");
  showLoading();
  analysisSection.hidden = true;
  resultSection.hidden = true;
  analysisText.textContent = "";
  if (atsScoreEl) atsScoreEl.hidden = true;
  if (subscoresEl) subscoresEl.hidden = true;
  resultText.textContent = "";
  lastResult = "";
  lastAnalysis = "";
  lastCv = "";
  lastCvOriginal = "";
  submitButton.disabled = true;

  try {
    const response = await fetch("/optimize", {
      method: "POST",
      body: new FormData(form),
    });

    const data = await response.json();

    if (!response.ok) {
      // The server sends errors as {"detail": "..."} — show that text.
      statusEl.textContent = tr("status.error") + " " + (data.detail || response.status);
      return;
    }

    lastResult = data.optimized_cv || "";
    const parts = splitResult(lastResult);
    lastAnalysis = parts.analysis;
    lastCv = parts.cv;
    lastCvOriginal = lastCv || lastResult;

    if (lastAnalysis) {
      renderAtsScore(lastAnalysis);
      renderSubScores(lastAnalysis);
      analysisText.textContent = lastAnalysis;
      analysisSection.hidden = false;
    }
    resultText.textContent = lastCv || lastResult;
    resultSection.hidden = false;
    statusEl.textContent = tr("status.done");
  } catch (error) {
    statusEl.textContent = tr("status.unreachable") + " (" + error.message + ")";
  } finally {
    hideLoading();
    submitButton.disabled = false;
  }
});

copyButton.addEventListener("click", async () => {
  // Copy the polished CV, not the analysis.
  await navigator.clipboard.writeText(lastCv || lastResult);
  statusEl.textContent = tr("status.copied");
});

// Change 26 — the optimised CV on the page is editable:
// click it and change any line you do not like. Every
// keystroke updates lastCv, so Copy, Download as .txt
// and Download as PDF all use the edited version, not
// the original AI text. Reset brings the AI version back.
resultText.addEventListener("input", () => {
  lastCv = resultText.textContent;
});

resetButton.addEventListener("click", () => {
  if (!lastCvOriginal) return;
  resultText.textContent = lastCvOriginal;
  lastCv = lastCvOriginal;
  statusEl.textContent = tr("status.reset");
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
  statusEl.textContent = tr("status.pdf.making");
  try {
    const formData = new FormData();
    formData.append("optimized_cv", lastCv || lastResult);
    const response = await fetch("/download-pdf", {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      statusEl.textContent = tr("status.error") + " " + (data.detail || response.status);
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "optimized-cv.pdf";
    link.click();
    URL.revokeObjectURL(url);
    statusEl.textContent = tr("status.pdf.done");
  } catch (error) {
    statusEl.textContent = tr("status.pdf.error") + " " + error.message;
  }
});

// Change 29 — same as the PDF download, but asks the server
// for a .docx instead. It sends lastCv, so it uses the edited
// CV (Change 26), not the original AI text.
downloadDocxButton.addEventListener("click", async () => {
  statusEl.textContent = tr("status.docx.making");
  try {
    const formData = new FormData();
    formData.append("optimized_cv", lastCv || lastResult);
    const response = await fetch("/download-docx", {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      statusEl.textContent = tr("status.error") + " " + (data.detail || response.status);
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "optimized-cv.docx";
    link.click();
    URL.revokeObjectURL(url);
    statusEl.textContent = tr("status.docx.done");
  } catch (error) {
    statusEl.textContent = tr("status.docx.error") + " " + error.message;
  }
});
