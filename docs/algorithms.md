# FarmIQ Algorithms

## Authentication

1. Validate registration fields and Nepali mobile number format.
2. Normalize email to lowercase and phone to digits with an optional `+`.
3. Check the database for duplicate email or phone values.
4. Hash the password using bcrypt before the User document is saved.
5. Sign a JWT with the user ID and configured expiry.
6. Verify the bearer token on protected requests and load the associated user.

Password changes require the current password. The new password is validated and then rehashed by the User model's save hook.

## Pagination

For collection requests:

```text
page = maximum(requested page, 1)
limit = minimum(maximum(requested limit, 1), 100)
skip = (page - 1) * limit
```

The API returns the current page, item count, total document count, and page count.

## User data isolation

Every resource query includes the authenticated user's MongoDB ID:

```text
filter = { user: authenticatedUserId }
```

This prevents users from reading, updating, or deleting another user's crop, plant, soil, task, or harvest records.

## Weather retrieval

1. Require a location or city parameter.
2. Call OpenWeatherMap using the configured API key and unit system.
3. Apply a 10-second request timeout.
4. Return the provider response or an upstream/configuration error.

## AI agricultural guidance

When `GEMINI_API_KEY` is configured, FarmIQ sends the user's question and optional context to the configured Gemini model.

When the key is absent, the local service evaluates keywords such as soil, watering, compost, pests, planting, crops, irrigation, and sowing. It returns general recommendations and a notice to verify important decisions with a local agricultural specialist.