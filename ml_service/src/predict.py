import joblib
import pandas as pd
import shap
import json
import sys

# ----------------------
# Load trained objects
# ----------------------

model = joblib.load("models/regret_model.pkl")
encoders = joblib.load("models/encoders.pkl")
scaler = joblib.load("models/scaler.pkl")

# ----------------------
# Receive input
# ----------------------

if len(sys.argv) > 1:
    input_data = json.loads(sys.argv[1])
else:
    input_data = {
        "price": 12000,
        "income": 35000,
        "impulse_score": 8,
        "mood": "stressed",
        "category": "electronics",
        "sleep_hours": 4,
        "day_of_week": "Saturday"
    }

# ----------------------
# Convert to DataFrame
# ----------------------

df = pd.DataFrame([input_data])

# ----------------------
# Feature Engineering
# ----------------------

df["price_ratio"] = df["price"] / df["income"]
df["high_impulse"] = (df["impulse_score"] >= 7).astype(int)
df["sleep_deprived"] = (df["sleep_hours"] < 5).astype(int)
df["weekend_purchase"] = df["day_of_week"].isin(["Saturday", "Sunday"]).astype(int)
df["financial_stress"] = (df["price"] > 0.35 * df["income"]).astype(int)

# ----------------------
# Encode categorical
# ----------------------

for col, encoder in encoders.items():
    df[col] = encoder.transform(df[col])

# ----------------------
# FORCE EXACT TRAINING FEATURE ORDER
# ----------------------

feature_order = [
    "price",
    "income",
    "impulse_score",
    "mood",
    "category",
    "sleep_hours",
    "day_of_week",
    "price_ratio",
    "high_impulse",
    "sleep_deprived",
    "weekend_purchase",
    "financial_stress"
]

df = df.reindex(columns=feature_order)

# ----------------------
# Convert to numpy before scaling
# ----------------------

X = df.values

# ----------------------
# Scaling
# ----------------------

X_scaled = scaler.transform(X)

# ----------------------
# Prediction
# ----------------------

probability = model.predict_proba(X_scaled)[0][1]

# ----------------------
# SHAP Explanation
# ----------------------

explainer = shap.Explainer(model)
shap_values = explainer(X_scaled)

feature_importance = abs(shap_values.values[0])

importance = sorted(
    zip(feature_order, feature_importance),
    key=lambda x: x[1],
    reverse=True
)

# ----------------------
# Human explanations
# ----------------------

explanations = {
    "high_impulse": "High impulse score",
    "financial_stress": "Purchase expensive relative to income",
    "sleep_deprived": "Low sleep before purchase",
    "weekend_purchase": "Weekend purchase behavior",
    "price_ratio": "High price compared to income",
}

reasons = []

for feature, score in importance[:3]:
    reasons.append(explanations.get(feature, feature))

# ----------------------
# Output JSON
# ----------------------

output = {
    "probability": round(probability * 100, 2),
    "reasons": reasons
}

print(json.dumps(output))