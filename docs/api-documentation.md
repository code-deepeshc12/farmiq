# FarmIQ API Documentation

Base URL: `http://localhost:5000`

All protected endpoints require:

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## Response format

Success responses include `success: true` and usually a `data` property. Error responses use:

```json
{
  "success": false,
  "message": "Description of the error"
}
```

## Health

### GET `/api/health`

Returns server status.

## Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in with email or phone |
| GET | `/api/auth/google/config` | Return whether Google sign-in is configured |
| POST | `/api/auth/google` | Verify a Google Identity Services ID token and sign in |
| GET | `/api/auth/me` | Get the authenticated user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/password` | Change password |
| POST | `/api/auth/logout` | Log out |

### Register

```json
{
  "fullName": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "+9779812345678",
  "role": "farmer",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123"
}
```

Roles: `farmer`, `student`, `gardener`, `other`.

Google sign-in accepts `{ "credential": "<Google ID token>" }` at `POST /api/auth/google`. The server verifies the token audience against `GOOGLE_CLIENT_ID`. First-time Google accounts are created without a phone number or password; a later verified Google sign-in can link to an existing account with the same email.

### Login

Email login:

```json
{
  "loginMethod": "email",
  "email": "aarav@example.com",
  "password": "SecurePass123"
}
```

Phone login:

```json
{
  "loginMethod": "phone",
  "phone": "+9779812345678",
  "password": "SecurePass123"
}
```

## Farm resources

These endpoints are protected and return records owned by the authenticated user.

| Resource | Collection | Item |
|---|---|---|
| Crops | `/api/crops` | `/api/crops/:id` |
| Plants | `/api/plants` | `/api/plants/:id` |
| Soil | `/api/soil` | `/api/soil/:id` |
| Tasks | `/api/tasks` | `/api/tasks/:id` |
| Harvest | `/api/harvest` | `/api/harvest/:id` |

Each collection supports `GET` and `POST`. Each item supports `GET`, `PUT`, `PATCH`, and `DELETE`.

Collection requests support `page`, `limit`, `status`, and `category` query parameters where applicable.

### Task example

```json
{
  "title": "Inspect tomato plants",
  "description": "Check leaves for pests",
  "category": "pest-control",
  "priority": "high",
  "status": "pending",
  "dueDate": "2026-12-20"
}
```

### Crop example

```json
{
  "name": "Tomato",
  "variety": "Local red",
  "area": 2,
  "areaUnit": "ropani",
  "plantingDate": "2026-12-20",
  "status": "planned"
}
```

## Weather

| Method | Endpoint | Parameters |
|---|---|---|
| GET | `/api/weather/current?location=Kathmandu&units=metric` | location/city, units |
| GET | `/api/weather/forecast?location=Kathmandu&units=metric` | location/city, units |

Weather integration requires `WEATHER_API_KEY`.

## AI and agricultural advice

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/chat` | Gemini-backed advice or local fallback |
| POST | `/api/ai/advice` | Local rule-based agricultural guidance |

Example:

```json
{
  "message": "How should I improve clay soil?",
  "context": {
    "region": "Kathmandu",
    "crop": "tomato"
  }
}
```