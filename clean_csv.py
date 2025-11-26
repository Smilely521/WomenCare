import pandas as pd

input_file = "dataset/menstrual_cycle_dataset_with_factors.csv"
output_file = "dataset/cleaned_dataset.csv"

print("Cleaning CSV...")

# Read using ISO-8859-1 to avoid decode errors
df = pd.read_csv(input_file, encoding="ISO-8859-1")

# Save as proper UTF-8
df.to_csv(output_file, index=False, encoding="utf-8")

print("Done! Saved cleaned_dataset.csv")