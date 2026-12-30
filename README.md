# Day 01 — Student Marks Analyzer (Node.js Rewrite)

A rewrite of my Day 1 Student Marks Analyzer project in Node.js + HTML/CSS/JS.
The original version was built in Python with Pandas, Matplotlib and Seaborn.
This version does the same analysis with plain Node.js — no external
dependencies — and presents the results as an HTML report with inline SVG
charts instead of PNG images.

## What it does

- Loads marks from a CSV file
- Calculates each student's total, average and Pass/Fail result
- Calculates subject-wise averages
- Prints the top 3 students and the pass rate
- Builds an HTML report (`report.html`) with three SVG charts:
  subject-wise averages (bar chart), marks distribution (histogram),
  and Pass vs Fail marks spread (boxplot)
- Writes the full per-student results to `results.csv`

## How to run

No installation needed — plain Node.js, no npm packages required.

```bash
node student_marks_analyzer.js
```

## Output

- `results.csv` — complete data with total, average and result for each student
- `report.html` — full report with the summary statistics, three SVG charts
  and the results table

## Results

Analysis of 10 students across 4 subjects (Maths, Python, English, Science).

**Subject-wise averages**

| Subject | Average |
|---------|---------|
| Maths   | 70.0    |
| Python  | 71.1    |
| English | 69.0    |
| Science | 70.1    |

**Overall statistics**

- Overall average: 70.05
- Topper: Sneha — 91.25
- Top 3 students: Sneha (91.25), Meera (88.75), Asha (85.75)
- Pass rate: 90.0% — 9 of 10 students passed
- Lowest average: Vikram — 38.75 (Fail, the only student below the 40 pass mark)
- Average marks range: 38.75 to 91.25

These results are identical to the original Python version — the same data,
the same statistics, a new stack.

## What I learned

- Reading and parsing CSV files with Node.js (`fs`, no libraries)
- Computing aggregates — totals, averages, pass rates, percentiles — in plain JavaScript
- Drawing bar charts, histograms and boxplots as inline SVG in HTML
- Rewriting a working project in a different stack while keeping the output identical

Day 1 of my daily projects, rewritten in Node.js + HTML/CSS/JS.
