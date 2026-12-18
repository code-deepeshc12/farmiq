# FarmIQ Database

FarmIQ uses MongoDB with Mongoose.

## Local setup

1. Install and start MongoDB locally.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGO_URI` if not using the default local database.
4. Set a unique `JWT_SECRET`.
5. Start the server with `npm start` from the `backend` directory.

Default local URI:

```text
mongodb://127.0.0.1:27017/farmiq
```

MongoDB URI example for Atlas or another remote provider:

```text
mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
```

Never commit credentials or the populated `.env` file.

## Collections

| Mongoose model | MongoDB collection | Purpose |
|---|---|---|
| User | users | Accounts and password hashes |
| Crop | crops | Crop plans and growing status |
| Plant | plants | Plant observations and diagnoses |
| Soil | soils | Soil test records |
| Task | tasks | Farm work |
| Harvest | harvests | Harvest records |

## Ownership

Farm records include a `user` reference to a User document. API collection queries and item operations filter by the authenticated user's ID.

## Database indexes

Mongoose creates supporting indexes for:

- Unique user email and phone values
- User records sorted by creation time
- User resource status and category/priority lookups
- Task status and due date
- Harvest date and crop name

## Connection behavior

`backend/config/db.js` exports `connectDB` and `disconnectDB`.

- `connectDB()` applies strict query behavior, connects with a selection timeout, and listens for connection events.
- `disconnectDB()` closes the Mongoose connection during server shutdown.
- Production startup requires `MONGO_URI`.
