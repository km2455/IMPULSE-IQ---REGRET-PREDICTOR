# Impulse IQ — Frontend

React frontend for the Impulse Buy Prediction app.

## Setup

```bash
cd impulse-iq
npm install
npm start
```

App runs on http://localhost:3000

## Environment

Copy `.env.example` to `.env` and set your ML backend URL:
```
REACT_APP_API_URL=http://localhost:5000
```

If the backend is unavailable, the app falls back to local risk calculation.

## File Structure

```
src/
├── App.js                        # Routes + providers
├── index.js                      # Entry point
├── styles/
│   └── theme.css                 # Global CSS variables & shared styles
├── context/
│   └── UserContext.jsx           # Global state (user, predictions)
├── services/
│   └── api.js                    # Backend calls + local fallback logic
├── components/
│   ├── Navbar/
│   │   ├── Navbar.jsx
│   │   └── Navbar.css
│   ├── StatCard/
│   │   ├── StatCard.jsx
│   │   └── StatCard.css
│   ├── ChipGroup/
│   │   ├── ChipGroup.jsx
│   │   └── ChipGroup.css
│   └── DashboardCard/
│       ├── DashboardCard.jsx
│       └── DashboardCard.css
└── pages/
    ├── LoginPage/
    │   ├── LoginPage.jsx         # Registration form with income dropdown
    │   └── LoginPage.css
    ├── Dashboard/
    │   ├── Dashboard.jsx         # Stats + navigation cards
    │   └── Dashboard.css
    ├── PredictPage/
    │   ├── PredictPage.jsx       # Purchase analysis form
    │   └── PredictPage.css
    ├── ResultPage/
    │   ├── ResultPage.jsx        # Risk score + recommendation
    │   └── ResultPage.css
    ├── RecheckPage/
    │   ├── RecheckPage.jsx       # Email preview + profile update
    │   └── RecheckPage.css
    └── HistoryPage/
        ├── HistoryPage.jsx       # Past predictions list
        └── HistoryPage.css
```

## Pages & Routes

| Route        | Page         | Description                          |
|-------------|--------------|--------------------------------------|
| `/`          | LoginPage    | User registration + income selection |
| `/dashboard` | Dashboard    | Stats overview + navigation          |
| `/predict`   | PredictPage  | Impulse purchase analyser            |
| `/result`    | ResultPage   | Risk score + AI recommendation       |
| `/recheck`   | RecheckPage  | Recheck email + profile update       |
| `/history`   | HistoryPage  | Past predictions with outcomes       |

## Color Palette

| Name             | Hex       |
|-----------------|-----------|
| Porcelain Blush  | `#ECE4DB` |
| Rosewood Dust    | `#C4A69B` |
| Stone Linen      | `#B8AB9C` |
| Warm Parchment   | `#CFC8BE` |
| Olive Mist       | `#BAB8A2` |
| Deep Brown       | `#5C4033` |
