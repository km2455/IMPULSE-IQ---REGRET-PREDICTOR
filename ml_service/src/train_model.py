import pandas as pd
import joblib

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report

from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier

from imblearn.over_sampling import SMOTE
from xgboost import XGBClassifier

from preprocess import preprocess_data


# ---------------------
# Load dataset
# ---------------------

df = pd.read_csv("data/fixed_dataset.csv")

print("Dataset shape:", df.shape)

# ---------------------
# Preprocess
# ---------------------

df, encoders = preprocess_data(df)

# ---------------------
# Features & Target
# ---------------------

X = df.drop("regret", axis=1)
y = df["regret"]

# ---------------------
# Train test split
# ---------------------

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# ---------------------
# SMOTE
# ---------------------

smote = SMOTE(random_state=42)

X_train, y_train = smote.fit_resample(X_train, y_train)

# ---------------------
# Scaling
# ---------------------

scaler = StandardScaler()

X_train_scaled = scaler.fit_transform(X_train)

X_test_scaled = scaler.transform(X_test)

# ---------------------
# Models
# ---------------------

models = {

    "Logistic Regression": LogisticRegression(max_iter=1000),

    "Decision Tree": DecisionTreeClassifier(),

    "Random Forest": RandomForestClassifier(
        n_estimators=600,
        max_depth=15,
        random_state=42
    ),

    "Gradient Boosting": GradientBoostingClassifier(),

    "SVM": SVC(probability=True),

    "KNN": KNeighborsClassifier(),

    "XGBoost": XGBClassifier(
        n_estimators=600,
        learning_rate=0.03,
        max_depth=8,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42
    )
}

best_accuracy = 0
best_model = None
best_model_name = ""

# ---------------------
# Train models
# ---------------------

for name, model in models.items():

    print("\n====================")
    print("Training:", name)

    if name in ["Logistic Regression","SVM","KNN"]:

        model.fit(X_train_scaled, y_train)

        predictions = model.predict(X_test_scaled)

    else:

        model.fit(X_train, y_train)

        predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    print("Test Accuracy:", accuracy)

    print(classification_report(y_test, predictions))

    cv_scores = cross_val_score(model, X, y, cv=5)

    print("Cross Validation Accuracy:", cv_scores.mean())

    if accuracy > best_accuracy:

        best_accuracy = accuracy

        best_model = model

        best_model_name = name


# ---------------------
# Save model
# ---------------------

print("\nBest Model:", best_model_name)
print("Best Accuracy:", best_accuracy)

joblib.dump(best_model,"models/regret_model.pkl")
joblib.dump(encoders,"models/encoders.pkl")
joblib.dump(scaler,"models/scaler.pkl")

print("Model saved successfully.")