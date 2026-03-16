# Impulse IQ — Backend

Express + MongoDB backend with JWT authentication.

## Setup

```bash
cd impulse-iq-backend
npm install
cp .env.example .env     # fill in your MongoDB URI and JWT secret
npm run dev              # development (nodemon)
npm start                # production
```

## Environment Variables

| Variable         | Description                              |
|-----------------|------------------------------------------|
| `PORT`           | Server port (default: 5000)              |
| `MONGO_URI`      | MongoDB connection string                |
| `JWT_SECRET`     | Secret key for signing JWT tokens        |
| `JWT_EXPIRES_IN` | Token expiry (default: 7d)               |
| `FRONTEND_URL`   | Allowed CORS origin (React app URL)      |

## MongoDB Atlas (free cloud DB)

1. Go to https://cloud.mongodb.com
2. Create free cluster → Connect → Get connection string
3. Paste into MONGO_URI in .env:
   `MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/impulseiq`

## API Endpoints

### Auth
| Method | Route                        | Description              | Auth |
|--------|------------------------------|--------------------------|------|
| POST   | /api/auth/register           | Create new account       | ✗    |
| POST   | /api/auth/login              | Sign in, get JWT         | ✗    |
| GET    | /api/auth/me                 | Get current user         | ✓    |
| PUT    | /api/auth/update             | Update profile           | ✓    |
| PUT    | /api/auth/change-password    | Change password          | ✓    |

### Predictions
| Method | Route                              | Description              | Auth |
|--------|------------------------------------|--------------------------|------|
| GET    | /api/predictions                   | All user's predictions   | ✓    |
| POST   | /api/predictions                   | Save new prediction      | ✓    |
| GET    | /api/predictions/:id               | Single prediction        | ✓    |
| PUT    | /api/predictions/:id/recheck       | Update recheck outcome   | ✓    |
| GET    | /api/predictions/stats/summary     | Dashboard stats          | ✓    |
