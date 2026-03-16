from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# ── Load saved models ────────────────────────────────────────────
BASE = os.path.dirname(__file__)

model    = joblib.load(os.path.join(BASE, 'models', 'regret_model.pkl'))
scaler   = joblib.load(os.path.join(BASE, 'models', 'scaler.pkl'))
encoders = joblib.load(os.path.join(BASE, 'models', 'encoders.pkl'))

# ── Detect if best model needs scaling ──────────────────────────
# Only Logistic Regression, SVM, KNN were trained on scaled data
SCALED_MODELS = ('LogisticRegression', 'SVC', 'KNeighborsClassifier')
needs_scaling = type(model).__name__ in SCALED_MODELS

print(f"Loaded model : {type(model).__name__}")
print(f"Needs scaling: {needs_scaling}")

# ── Health check ────────────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model' : type(model).__name__,
        'needs_scaling': needs_scaling
    })

# ── Predict ─────────────────────────────────────────────────────
@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()

        # ── Raw inputs ──────────────────────────────────────────
        price         = float(data.get('price', 0))
        income        = float(data.get('income', 50000))
        impulse_score = int(data.get('impulse_score', 5))
        mood          = data.get('mood', 'Neutral')
        category      = data.get('category', 'Clothes')
        sleep_hours   = int(data.get('sleep_hours', 7))
        day_of_week   = data.get('day_of_week', 'Monday')

        # ── Prevent division by zero (matches preprocess.py) ────
        if income == 0:
            income = 50000  # fallback to median-like value

        # ── Encode categoricals using saved LabelEncoders ───────
        mood_enc     = encoders['mood'].transform([mood])[0]
        category_enc = encoders['category'].transform([category])[0]
        day_enc      = encoders['day_of_week'].transform([day_of_week])[0]

        # ── Feature engineering (must match preprocess.py exactly)
        price_ratio      = price / income
        high_impulse     = int(impulse_score >= 7)
        sleep_deprived   = int(sleep_hours < 5)
        weekend_purchase = int(day_of_week in ['Saturday', 'Sunday'])
        financial_stress = int(price > 0.35 * income)

        # ── Build feature array (column order matches training) ──
        # Original cols:    price, income, impulse_score, mood, category, sleep_hours, day_of_week
        # Engineered cols:  price_ratio, high_impulse, sleep_deprived, weekend_purchase, financial_stress
        features = np.array([[
            price,
            income,
            impulse_score,
            mood_enc,
            category_enc,
            sleep_hours,
            day_enc,
            price_ratio,
            high_impulse,
            sleep_deprived,
            weekend_purchase,
            financial_stress
        ]])

        # ── Scale only if required by model type ─────────────────
        if needs_scaling:
            features = scaler.transform(features)

        # ── Predict ──────────────────────────────────────────────
        regret_pred = int(model.predict(features)[0])
        regret_prob = float(model.predict_proba(features)[0][1])

        # ── Convert probability to 0–100 risk score ──────────────
        risk_score = prob_to_risk(regret_prob, impulse_score, mood, sleep_hours)

        return jsonify({
            'risk':        risk_score,
            'regret':      regret_pred,
            'regret_prob': round(regret_prob, 3),
            'status':      'success'
        })

    except ValueError as ve:
        # Likely an unseen label in LabelEncoder
        return jsonify({
            'error': f'Encoding error — unseen value: {str(ve)}',
            'status': 'failed'
        }), 400

    except Exception as e:
        return jsonify({'error': str(e), 'status': 'failed'}), 500


def prob_to_risk(prob, impulse_score, mood, sleep_hours):
    """Convert regret probability → 0-100 risk score."""
    score = prob * 100
    if sleep_hours < 5:
        score += 8
    if mood in ['Stressed', 'Anxious']:
        score += 6
    if impulse_score >= 8:
        score += 5
    return int(min(100, max(1, round(score))))


if __name__ == '__main__':
    app.run(debug=True, port=5000)