"""
Day 01 — Student Marks Analyzer
Pandas + Matplotlib + Seaborn se student marks ka analysis.
Run:  python student_marks_analyzer.py
"""
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

sns.set_style("whitegrid")

# 1. Data load karo
df = pd.read_csv("data/student_marks.csv")
print("Total students:", len(df))
print(df.head(), "\n")

# 2. Har student ka total aur average
subjects = ["Maths", "Python", "English", "Science"]
df["Total"] = df[subjects].sum(axis=1)
df["Average"] = df[subjects].mean(axis=1).round(2)
df["Result"] = df["Average"].apply(lambda x: "Pass" if x >= 40 else "Fail")

# 3. Subject-wise average
subject_avg = df[subjects].mean().round(2)
print("Subject-wise average:\n", subject_avg, "\n")
print("Top 3 students:\n",
      df.nlargest(3, "Average")[["Name", "Average"]].to_string(index=False), "\n")
print("Pass rate:", round((df["Result"] == "Pass").mean() * 100, 1), "%")

# 4. Chart 1 — subject-wise average (bar chart)
plt.figure(figsize=(8, 5))
plt.bar(subject_avg.index, subject_avg.values, color=["#4C72B0", "#DD8452", "#55A868", "#C44E52"])
plt.title("Subject-wise Average Marks")
plt.xlabel("Subject")
plt.ylabel("Average Marks")
plt.ylim(0, 100)
plt.tight_layout()
plt.savefig("subject_average.png")
plt.close()

# 5. Chart 2 — marks distribution (histogram + boxplot)
fig, axes = plt.subplots(1, 2, figsize=(12, 5))
sns.histplot(df["Average"], bins=8, kde=True, ax=axes[0], color="#4C72B0")
axes[0].set_title("Distribution of Average Marks")
sns.boxplot(x="Result", y="Average", data=df, ax=axes[1], hue="Result", palette="Set2", legend=False)
axes[1].set_title("Pass vs Fail — Marks Spread")
plt.tight_layout()
plt.savefig("marks_distribution.png")
plt.close()

df.to_csv("results.csv", index=False)
print("\nDone! Charts saved: subject_average.png, marks_distribution.png")
print("Full results saved: results.csv")
