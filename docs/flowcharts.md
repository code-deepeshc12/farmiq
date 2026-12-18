# FarmIQ Flowcharts

## Application startup

```text
Start server
  -> Load environment variables
  -> Configure Express and CORS
  -> Connect to MongoDB
      -> Success: start listening
      -> Failure:
          -> MONGO_URI configured: stop with startup error
          -> MONGO_URI absent: continue in development
  -> Register API routes
  -> Register static frontend
  -> Listen on PORT
```

## Registration flow

```text
Submit registration form
  -> Validate required fields
  -> Validate email
  -> Validate Nepali phone
  -> Validate matching passwords
  -> Check duplicate email/phone
      -> Duplicate: return 409
      -> Available: hash password
  -> Create User
  -> Return JWT and public profile
```

## Protected resource flow

```text
Client sends request
  -> Read Bearer token
      -> Missing/invalid: return 401
      -> Valid: verify JWT
  -> Load User
      -> Missing: return 401
      -> Found: attach to request
  -> Apply user ownership filter
  -> Execute create/read/update/delete operation
  -> Return JSON response
```

## Weather flow

```text
Receive location
  -> Validate location
  -> Check WEATHER_API_KEY
      -> Missing: return 503
      -> Present: call OpenWeatherMap
  -> Normalize provider response
  -> Return success or provider error
```

## Agricultural assistance flow

```text
Receive message
  -> Validate message
  -> GEMINI_API_KEY present?
      -> Yes: call Gemini
      -> No: use local knowledge keyword matching
  -> Add agricultural guidance notice
  -> Return JSON response
```