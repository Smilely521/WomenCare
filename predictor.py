# predictor.py
import pandas as pd
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestRegressor
import numpy as np
from dataset_loader import get_dataset

# Load
df = get_dataset()

# Make a copy to be safe
df = df.copy()

# Basic cleaning: choose/rename columns you actually have
# Adjust these column names to match your cleaned_dataset.csv columns exactly
FEATURES = ["Age", "BMI", "Stress Level", "Exercise Frequency", "Sleep Hours", "Diet", "Symptoms"]
TARGET = "Cycle Length"   # <-- update to the proper target column in your CSV (e.g., "Cycle Length" or "Next Cycle Start Date")

# Ensure the features exist
for c in FEATURES + [TARGET]:
    if c not in df.columns:
        raise KeyError(f"Column missing in dataset: {c}")

# Fill numeric NAs safely (no chained inplace)
num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
for num in num_cols:
    fill_val = df[num].median() if not df[num].isna().all() else 0
    df[num] = df[num].fillna(fill_val)

# Encode categorical columns
categorical_cols = [c for c in FEATURES if df[c].dtype == "object"]
encoders = {}
for c in categorical_cols:
    le = LabelEncoder()
    df[c] = le.fit_transform(df[c].astype(str))
    encoders[c] = le

# Prepare X/y
X = df[FEATURES].copy()
y = df[TARGET].astype(float)

# Train model
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X, y)

def predict_period(user_data):
    """
    user_data: dict with the same FEATURE keys.
    """
    # Build input row
    row = {}
    for feat in FEATURES:
        if feat in user_data:
            val = user_data[feat]
        else:
            # default rules
            val = 0 if feat in num_cols else ""
        # if categorical, encode
        if feat in encoders:
            try:
                row[feat] = encoders[feat].transform([str(val)])[0]
            except Exception:
                # unseen category -> add as new label index approx
                # safer: map to most common
                mapping = {k:v for v,k in enumerate(encoders[feat].classes_)}
                row[feat] = mapping.get(str(val), 0)
        else:
            row[feat] = float(val) if isinstance(val, (int, float, str)) and str(val) != "" else 0.0

    input_df = pd.DataFrame([row], columns=FEATURES)
    pred = model.predict(input_df)[0]
    # simple risk guesses:
    risks = []
    # Example guesses — tune to your dataset and rules:
    if float(user_data.get("BMI", 0)) >= 30:
        risks.append("High BMI — could be associated with PCOD")
    if int(user_data.get("Stress Level", 0)) >= 4:
        risks.append("High stress — may affect cycles")
    if "thyroid" in str(user_data.get("Symptoms", "")).lower():
        risks.append("Thyroid symptom reported — consider testing")
    return {
        "predicted_cycle_length": round(float(pred), 2),
        "risks": risks
    }