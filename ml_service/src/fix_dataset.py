import pandas as pd
import numpy as np

# Load datasets
df1 = pd.read_csv("data/dataset1.csv")
df2 = pd.read_csv("data/dataset2.csv")

df = pd.concat([df1, df2], ignore_index=True)

# ---------------------
# Behavioral Features
# ---------------------

df["price_ratio"] = df["price"] / df["income"]

df["sleep_deprived"] = (df["sleep_hours"] < 5).astype(int)

df["weekend_purchase"] = df["day_of_week"].isin(
    ["Saturday","Sunday"]
).astype(int)

df["high_impulse"] = (df["impulse_score"] >= 7).astype(int)

# ---------------------
# Regret score
# ---------------------

df["regret_score"] = (
    df["price_ratio"] * 5 +
    df["impulse_score"] * 2 +
    df["sleep_deprived"] * 3 +
    df["weekend_purchase"] * 2
)

# Add randomness
df["regret_score"] += np.random.normal(0,1,len(df))

# Convert to binary label
df["regret"] = (df["regret_score"] > 8).astype(int)

df.drop(columns=["regret_score"], inplace=True)

# Save
df.to_csv("data/fixed_dataset.csv", index=False)

print("Dataset fixed successfully.")