/**
 * Day 01 — Student Marks Analyzer (Node.js rewrite)
 * Same analysis as the original Python version, rewritten in plain Node.js
 * with no external dependencies. Output is an HTML report with inline SVG
 * charts instead of PNG files.
 *
 * Run:  node student_marks_analyzer.js
 */
const fs = require("fs");
const path = require("path");

const BASE_DIR = __dirname;
const DATA_FILE = path.join(BASE_DIR, "data", "student_marks.csv");
const RESULTS_FILE = path.join(BASE_DIR, "results.csv");
const REPORT_FILE = path.join(BASE_DIR, "report.html");

const SUBJECTS = ["Maths", "Python", "English", "Science"];
const PASS_MARK = 40;
const CHART_COLORS = ["#4C72B0", "#DD8452", "#55A868", "#C44E52"];

// Format a number the way pandas writes a float to CSV:
// two-decimal rounding, trailing zeros trimmed, at least one decimal kept.
function fmt(value) {
  const rounded = Math.round(value * 100) / 100;
  let text = rounded.toFixed(2);
  text = text.replace(/0+$/, "").replace(/\.$/, ".0");
  return text;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function mean(values) {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

// Percentile with linear interpolation (same approach as numpy's default).
function percentile(sorted, q) {
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const lower = Math.floor(pos);
  const upper = Math.ceil(pos);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (pos - lower);
}

// ---------------------------------------------------------------------------
// 1. Load the data
// ---------------------------------------------------------------------------
const raw = fs.readFileSync(DATA_FILE, "utf8").trim();
const lines = raw.split("\n");
const header = lines[0].split(",");
const students = lines.slice(1).map((line) => {
  const parts = line.split(",");
  const row = {};
  header.forEach((col, i) => {
    row[col] = col === "Name" ? parts[i] : Number(parts[i]);
  });
  return row;
});

console.log("Total students:", students.length);

// ---------------------------------------------------------------------------
// 2. Total and average for each student
// ---------------------------------------------------------------------------
students.forEach((s) => {
  s.Total = SUBJECTS.reduce((sum, subject) => sum + s[subject], 0);
  s.Average = round2(mean(SUBJECTS.map((subject) => s[subject])));
  s.Result = s.Average >= PASS_MARK ? "Pass" : "Fail";
});

// ---------------------------------------------------------------------------
// 3. Subject-wise averages, top 3, pass rate
// ---------------------------------------------------------------------------
const subjectAvg = {};
SUBJECTS.forEach((subject) => {
  subjectAvg[subject] = round2(mean(students.map((s) => s[subject])));
});

const overallAvg = round2(mean(students.map((s) => s.Average)));
const top3 = [...students].sort((a, b) => b.Average - a.Average).slice(0, 3);
const passCount = students.filter((s) => s.Result === "Pass").length;
const passRate = round2((passCount / students.length) * 100);
const topper = top3[0];

console.log("\nSubject-wise average:");
SUBJECTS.forEach((subject) => console.log(`  ${subject}: ${fmt(subjectAvg[subject])}`));
console.log("\nOverall average:", fmt(overallAvg));
console.log("\nTop 3 students:");
top3.forEach((s, i) => console.log(`  ${i + 1}. ${s.Name} — ${fmt(s.Average)}`));
console.log(`\nTopper: ${topper.Name} (${fmt(topper.Average)})`);
console.log(`Pass rate: ${fmt(passRate)}% (${passCount} of ${students.length} passed)`);

// ---------------------------------------------------------------------------
// 4. Marks distribution — histogram with 8 bins over the average marks
// ---------------------------------------------------------------------------
const averages = students.map((s) => s.Average);
const minAvg = Math.min(...averages);
const maxAvg = Math.max(...averages);
const BIN_COUNT = 8;
const binWidth = (maxAvg - minAvg) / BIN_COUNT;
const bins = Array.from({ length: BIN_COUNT }, (_, i) => {
  const low = minAvg + i * binWidth;
  const high = low + binWidth;
  const count = averages.filter((v) =>
    i === BIN_COUNT - 1 ? v >= low && v <= high : v >= low && v < high
  ).length;
  return { low: round2(low), high: round2(high), count };
});

// Boxplot stats per result group (Pass vs Fail)
function boxStats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    min: sorted[0],
    q1: round2(percentile(sorted, 0.25)),
    median: round2(percentile(sorted, 0.5)),
    q3: round2(percentile(sorted, 0.75)),
    max: sorted[sorted.length - 1],
    n: sorted.length,
  };
}
const passBox = boxStats(students.filter((s) => s.Result === "Pass").map((s) => s.Average));
const failBox = boxStats(students.filter((s) => s.Result === "Fail").map((s) => s.Average));

// ---------------------------------------------------------------------------
// 5. Write results.csv (same columns and values as the original)
// ---------------------------------------------------------------------------
const resultsHeader = "Name,Maths,Python,English,Science,Total,Average,Result";
const resultsRows = students.map((s) =>
  [s.Name, s.Maths, s.Python, s.English, s.Science, s.Total, fmt(s.Average), s.Result].join(",")
);
fs.writeFileSync(RESULTS_FILE, [resultsHeader, ...resultsRows].join("\n") + "\n");

// ---------------------------------------------------------------------------
// 6. Build the SVG charts
// ---------------------------------------------------------------------------
function subjectAverageChart() {
  const W = 640, H = 360, padL = 50, padB = 50, padT = 40, padR = 20;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxVal = 100;
  const slot = chartW / SUBJECTS.length;
  const barW = 72;
  let bars = "";
  SUBJECTS.forEach((subject, i) => {
    const value = subjectAvg[subject];
    const barH = (value / maxVal) * chartH;
    const x = padL + i * slot + (slot - barW) / 2;
    const y = padT + chartH - barH;
    bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" fill="${CHART_COLORS[i]}" rx="4"/>`;
    bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="bold" fill="#222">${fmt(value)}</text>`;
    bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(padT + chartH + 24).toFixed(1)}" text-anchor="middle" font-size="14" fill="#222">${subject}</text>`;
  });
  let grid = "";
  [0, 25, 50, 75, 100].forEach((v) => {
    const y = padT + chartH - (v / maxVal) * chartH;
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e0e0e0" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="#666">${v}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Bar chart of subject-wise average marks">
    <text x="${W / 2}" y="22" text-anchor="middle" font-size="17" font-weight="bold" fill="#222">Subject-wise Average Marks</text>
    ${grid}
    ${bars}
    <text x="16" y="${padT + chartH / 2}" text-anchor="middle" font-size="13" fill="#666" transform="rotate(-90 16 ${padT + chartH / 2})">Average Marks</text>
  </svg>`;
}

function distributionChart() {
  const W = 640, H = 360, padL = 50, padB = 56, padT = 40, padR = 20;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxCount = Math.max(...bins.map((b) => b.count));
  const slot = chartW / BIN_COUNT;
  const barW = slot - 8;
  let bars = "";
  bins.forEach((bin, i) => {
    const barH = (bin.count / maxCount) * chartH;
    const x = padL + i * slot + 4;
    const y = padT + chartH - barH;
    bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="#4C72B0" rx="3"/>`;
    if (bin.count > 0) {
      bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="bold" fill="#222">${bin.count}</text>`;
    }
    bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(padT + chartH + 20).toFixed(1)}" text-anchor="middle" font-size="11" fill="#444">${fmt(bin.low)}–${fmt(bin.high)}</text>`;
  });
  let grid = "";
  for (let v = 0; v <= maxCount; v++) {
    const y = padT + chartH - (v / maxCount) * chartH;
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e0e0e0" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="#666">${v}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Histogram of average marks across 8 bins">
    <text x="${W / 2}" y="22" text-anchor="middle" font-size="17" font-weight="bold" fill="#222">Distribution of Average Marks</text>
    ${grid}
    ${bars}
    <text x="${padL + chartW / 2}" y="${H - 8}" text-anchor="middle" font-size="13" fill="#666">Average Marks (8 bins)</text>
  </svg>`;
}

function boxplotChart() {
  const W = 640, H = 300, padL = 60, padB = 50, padT = 40, padR = 30;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const scale = (v) => padL + (v / 100) * chartW;
  const groups = [
    { label: "Pass", stats: passBox, color: "#55A868" },
    { label: "Fail", stats: failBox, color: "#C44E52" },
  ];
  const rowH = chartH / groups.length;
  let rows = "";
  groups.forEach((g, i) => {
    const cy = padT + rowH * (i + 0.5);
    const s = g.stats;
    const boxTop = cy - 26, boxBottom = cy + 26;
    if (s.n === 1) {
      rows += `<line x1="${scale(s.min).toFixed(1)}" y1="${boxTop}" x2="${scale(s.min).toFixed(1)}" y2="${boxBottom}" stroke="${g.color}" stroke-width="4"/>`;
      rows += `<circle cx="${scale(s.min).toFixed(1)}" cy="${cy}" r="6" fill="${g.color}"/>`;
    } else {
      rows += `<line x1="${scale(s.min).toFixed(1)}" y1="${cy}" x2="${scale(s.q1).toFixed(1)}" y2="${cy}" stroke="${g.color}" stroke-width="2"/>`;
      rows += `<line x1="${scale(s.q3).toFixed(1)}" y1="${cy}" x2="${scale(s.max).toFixed(1)}" y2="${cy}" stroke="${g.color}" stroke-width="2"/>`;
      rows += `<line x1="${scale(s.min).toFixed(1)}" y1="${boxTop}" x2="${scale(s.min).toFixed(1)}" y2="${boxBottom}" stroke="${g.color}" stroke-width="2"/>`;
      rows += `<line x1="${scale(s.max).toFixed(1)}" y1="${boxTop}" x2="${scale(s.max).toFixed(1)}" y2="${boxBottom}" stroke="${g.color}" stroke-width="2"/>`;
      rows += `<rect x="${scale(s.q1).toFixed(1)}" y="${boxTop}" width="${(scale(s.q3) - scale(s.q1)).toFixed(1)}" height="${boxBottom - boxTop}" fill="${g.color}" fill-opacity="0.35" stroke="${g.color}" stroke-width="2"/>`;
      rows += `<line x1="${scale(s.median).toFixed(1)}" y1="${boxTop}" x2="${scale(s.median).toFixed(1)}" y2="${boxBottom}" stroke="${g.color}" stroke-width="3"/>`;
    }
    rows += `<text x="${padL - 12}" y="${cy + 5}" text-anchor="end" font-size="14" font-weight="bold" fill="#222">${g.label} (n=${s.n})</text>`;
    rows += `<text x="${scale(s.min).toFixed(1)}" y="${boxBottom + 20}" text-anchor="middle" font-size="11" fill="#555">min ${fmt(s.min)}</text>`;
    rows += `<text x="${scale(s.median).toFixed(1)}" y="${boxTop - 8}" text-anchor="middle" font-size="11" fill="#555">median ${fmt(s.median)}</text>`;
    rows += `<text x="${scale(s.max).toFixed(1)}" y="${boxBottom + 20}" text-anchor="middle" font-size="11" fill="#555">max ${fmt(s.max)}</text>`;
  });
  let grid = "";
  [0, 25, 50, 75, 100].forEach((v) => {
    grid += `<line x1="${scale(v)}" y1="${padT}" x2="${scale(v)}" y2="${padT + chartH}" stroke="#e0e0e0" stroke-width="1"/>`;
    grid += `<text x="${scale(v)}" y="${padT + chartH + 36}" text-anchor="middle" font-size="12" fill="#666">${v}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Boxplot of average marks for Pass and Fail students">
    <text x="${W / 2}" y="22" text-anchor="middle" font-size="17" font-weight="bold" fill="#222">Pass vs Fail — Marks Spread</text>
    ${grid}
    ${rows}
  </svg>`;
}

// ---------------------------------------------------------------------------
// 7. Write report.html
// ---------------------------------------------------------------------------
const tableRows = students
  .map((s) => `<tr><td>${s.Name}</td><td>${s.Maths}</td><td>${s.Python}</td><td>${s.English}</td><td>${s.Science}</td><td>${s.Total}</td><td>${fmt(s.Average)}</td><td class="${s.Result === "Pass" ? "pass" : "fail"}">${s.Result}</td></tr>`)
  .join("\n      ");

const top3Items = top3
  .map((s, i) => `<li><strong>${i + 1}. ${s.Name}</strong> — average ${fmt(s.Average)}</li>`)
  .join("\n        ");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Student Marks Analyzer — Report</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; max-width: 860px; margin: 0 auto; padding: 24px; color: #222; background: #fafafa; }
  h1 { font-size: 28px; margin-bottom: 4px; }
  h2 { font-size: 20px; margin-top: 36px; border-bottom: 2px solid #4C72B0; padding-bottom: 6px; }
  p.subtitle { color: #555; margin-top: 0; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin: 20px 0; }
  .card { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 14px; text-align: center; }
  .card .value { font-size: 26px; font-weight: bold; color: #4C72B0; }
  .card .label { font-size: 13px; color: #666; margin-top: 4px; }
  .chart { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 16px; margin: 16px 0; }
  table { width: 100%; border-collapse: collapse; background: #fff; }
  th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: center; }
  th { background: #4C72B0; color: #fff; }
  td:first-child { text-align: left; font-weight: bold; }
  .pass { color: #2e7d32; font-weight: bold; }
  .fail { color: #c62828; font-weight: bold; }
  ol { line-height: 1.7; }
  footer { margin-top: 32px; color: #888; font-size: 13px; }
</style>
</head>
<body>
  <h1>Student Marks Analyzer</h1>
  <p class="subtitle">Analysis of ${students.length} students across ${SUBJECTS.length} subjects (Maths, Python, English, Science). Rewritten in Node.js + HTML/CSS/JS — the same analysis as the original Python version.</p>

  <div class="stats">
    <div class="card"><div class="value">${students.length}</div><div class="label">Students</div></div>
    <div class="card"><div class="value">${fmt(overallAvg)}</div><div class="label">Overall Average</div></div>
    <div class="card"><div class="value">${topper.Name}</div><div class="label">Topper (${fmt(topper.Average)})</div></div>
    <div class="card"><div class="value">${fmt(passRate)}%</div><div class="label">Pass Rate (${passCount} of ${students.length})</div></div>
  </div>

  <h2>Subject-wise Averages</h2>
  <p>Maths ${fmt(subjectAvg.Maths)} &middot; Python ${fmt(subjectAvg.Python)} &middot; English ${fmt(subjectAvg.English)} &middot; Science ${fmt(subjectAvg.Science)}</p>
  <div class="chart">
    ${subjectAverageChart()}
  </div>

  <h2>Marks Distribution</h2>
  <p>Average marks range from ${fmt(minAvg)} to ${fmt(maxAvg)}. The histogram below uses ${BIN_COUNT} bins.</p>
  <div class="chart">
    ${distributionChart()}
  </div>
  <div class="chart">
    ${boxplotChart()}
  </div>

  <h2>Top 3 Students</h2>
  <ol>
        ${top3Items}
  </ol>

  <h2>Full Results</h2>
  <table>
    <thead>
      <tr><th>Name</th><th>Maths</th><th>Python</th><th>English</th><th>Science</th><th>Total</th><th>Average</th><th>Result</th></tr>
    </thead>
    <tbody>
      ${tableRows}
    </tbody>
  </table>

  <footer>Generated by student_marks_analyzer.js (Node.js, no external dependencies). Source data: data/student_marks.csv. Full results: results.csv.</footer>
</body>
</html>
`;

fs.writeFileSync(REPORT_FILE, html);

console.log("\nDone! Report saved: report.html");
console.log("Full results saved: results.csv");
