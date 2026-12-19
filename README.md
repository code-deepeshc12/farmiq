# FarmIQ

FarmIQ is a full-stack agricultural planning and guidance application for crops, soil, tasks, pests, weather, and harvest records.

## Features

- Email and Nepali phone authentication with JWT
- Crop planning and ownership-protected CRUD records
- Farm task management
- Soil health assessment
- Compost, area, and watering calculators
- Plant and pest guidance forms
- OpenWeatherMap weather integration
- Gemini agricultural assistance with a local fallback
- Responsive Tailwind-based frontend

## Project structure

```text
backend/     Express API, Mongoose models, routes, controllers, and services
database/    PostgreSQL-style schema and seed SQL reference
docs/        API, database, algorithm, and flowchart documentation
frontend/    HTML, CSS, and browser JavaScript
```

## Requirements

- Node.js 18 or newer
- MongoDB local or Atlas
- Optional OpenWeatherMap API key
- Optional Gemini API key

## Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
cd ..
npm start
```

Open `http://localhost:5000`.

The root `npm start` script forwards to the backend. You can also run the server directly from `backend/` with `npm start`.

## Environment variables

Copy `.env.example` to `.env` and configure:

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No | Server port, default 5000 |
| `NODE_ENV` | No | development or production |
| `CLIENT_URL` | No | Allowed CORS origin(s) |
| `MONGO_URI` | Production | MongoDB connection URI |
| `JWT_SECRET` | Yes | JWT signing secret |
| `JWT_EXPIRE` | No | Token lifetime |
| `WEATHER_API_KEY` | Optional | OpenWeatherMap key |
| `WEATHER_API_URL` | Optional | Weather API URL |
| `GEMINI_API_KEY` | Optional | Gemini API key |
| `GEMINI_MODEL` | Optional | Gemini model name |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth web client ID; required for Google sign-in |

Generate a JWT secret:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## API

See [docs/api-documentation.md](docs/api-documentation.md).

Main route groups:

- `/api/auth`
- `/api/crops`
- `/api/plants`
- `/api/soil`
- `/api/tasks`
- `/api/harvest`
- `/api/weather`
- `/api/ai`

Use `Authorization: Bearer <token>` for protected routes.

Google sign-in requires a Web application OAuth client ID from Google Cloud Console. Set it in `backend/.env` as `GOOGLE_CLIENT_ID` and add the origin you use to access Farmiq (for example `http://localhost:5000`) to the OAuth client's authorized JavaScript origins. Google sign-in remains unavailable until this is configured; email/password registration and login work independently.

## Development

```powershell
cd backend
npm run dev
```

Syntax check:

```powershell
npm run check
```

## Database

MongoDB is the backend runtime database. Mongoose models are in `backend/models`.
The SQL files in `database/` are a relational reference schema and seed set, not the Mongoose runtime schema.

See [docs/database.md](docs/database.md).