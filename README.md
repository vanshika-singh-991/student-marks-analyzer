# Day 01 — Student Marks Analyzer 📊

Pandas, Matplotlib aur Seaborn se student marks ka complete analysis.

## Kya karta hai
- CSV se marks load karta hai
- Har student ka total, average aur Pass/Fail nikaalta hai
- Subject-wise average batata hai
- Top 3 students aur pass rate print karta hai
- 2 charts banata hai: subject-wise average (bar) aur marks distribution (histogram + boxplot)

## Run karo
```bash
pip install -r requirements.txt
python student_marks_analyzer.py
```

## Output
- `subject_average.png` — har subject ka average
- `marks_distribution.png` — average marks ka distribution aur Pass vs Fail spread
- `results.csv` — total, average aur result ke saath poora data

## Seekha kya
- `pd.read_csv`, `groupby` jaisi aggregation, `apply` se custom column
- Matplotlib bar chart, Seaborn `histplot` aur `boxplot`
- Analysis ko charts ke saath present karna

Day 1 of my daily Python / Data Science projects 🚀
