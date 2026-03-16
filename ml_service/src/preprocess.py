from sklearn.preprocessing import LabelEncoder
import numpy as np

def preprocess_data(df):

    # Prevent division errors
    df["income"] = df["income"].replace(0, np.nan)
    df["income"] = df["income"].fillna(df["income"].median())

    # ------------------
    # Feature Engineering
    # ------------------

    df["price_ratio"] = df["price"] / df["income"]

    df["high_impulse"] = (df["impulse_score"] >= 7).astype(int)

    df["sleep_deprived"] = (df["sleep_hours"] < 5).astype(int)

    df["weekend_purchase"] = df["day_of_week"].isin(
        ["Saturday","Sunday"]
    ).astype(int)

    df["financial_stress"] = (
        df["price"] > 0.35 * df["income"]
    ).astype(int)

    # ------------------
    # Encode categories
    # ------------------

    encoders = {}

    categorical_cols = ["mood","category","day_of_week"]

    for col in categorical_cols:

        le = LabelEncoder()

        df[col] = le.fit_transform(df[col])

        encoders[col] = le

    return df, encoders