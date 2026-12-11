# User Management REST API

A beginner-friendly Express and MongoDB API for creating, reading, updating and deleting users. It validates input, hashes passwords with bcryptjs, and handles errors centrally. It does not implement authentication.

## Stack and structure

Node.js, Express, MongoDB, Mongoose, bcryptjs and dotenv. Postman can be used to exercise the API.

```text
config/db.js                  MongoDB connection
models/userModel.js           User schema
service/userService.js        Business logic
controller/userController.js  HTTP request handlers
routes/userRoute.js           User routes
middleware/errorMiddleware.js Central error handler
app.js                        Express application
index.js                      Startup
test/integration.js           Isolated integration checks
MERN-FSD-User-Management.postman_collection.json
```

## Setup

1. Install Node.js and make a MongoDB deployment available.
2. Run `npm install` in this directory.
3. Copy `.env.example` to `.env` and set `MONGO_URI` for your deployment and `PORT` (default example: 5000). Keep `.env` private.
4. Run `npm start`. Startup connects to MongoDB and ensures the user indexes exist. Existing duplicate emails must be resolved before the unique index can be created.

## Endpoints

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/health` | Health check | 200 |
| POST | `/api/users` | Create | 201 |
| GET | `/api/users` | List users and count | 200 |
| GET | `/api/users/:id` | Get one user | 200 |
| PATCH | `/api/users/:id` | Update supplied fields | 200 |
| DELETE | `/api/users/:id` | Delete one user | 200 |

Example create body:

```json
{ "name": "Ada", "email": "ada@example.com", "password": "Strong!Pass1", "age": 18, "role": "USER" }
```

`role` is optional and defaults to `USER`; `ADMIN` is also allowed. Passwords require eight characters, uppercase, lowercase and a special character, and cannot exceed 72 UTF-8 bytes. The API returns the created user under `data` without a password:

```json
{ "success": true, "message": "User created successfully", "data": { "name": "Ada", "email": "ada@example.com", "age": 18, "role": "USER" } }
```

The actual document also contains `_id`, `createdAt`, and `updatedAt`. For example, send `{ "age": 20 }` in a PATCH request to change only the age. GET `/health` returns `{ "status": "OK", "message": "Server is running" }`. GET `/api/users` returns `{ "success": true, "count": 0, "data": [] }` when empty.

Errors have `success: false` and a `message`; validation errors also include an `errors` array. Invalid input and malformed IDs return 400, missing users and routes return 404, duplicate email returns 409, and unexpected errors return 500 without a stack trace.

## Postman

Import `MERN-FSD-User-Management.postman_collection.json` into Postman, start the server, and run the collection in order. Its `baseUrl` defaults to `http://localhost:5000`. It generates unique emails, captures IDs, and deletes its created users at the end. If a run is interrupted, delete only the captured test IDs manually. Avoid running the collection against data you cannot access or clean up.

## Verification

Run `node test/integration.js` with MongoDB available. It uses a uniquely named test database, starts a separate server, and deletes only its own test users. The empty test database and index may remain. The automated run on 2026-12-11 passed all 26 required cases and the additional checks listed in the final review report. To verify manually in MongoDB Compass, connect using your own URI, select the database and `users` collection, inspect a user and the Indexes tab, then verify that the stored password is a bcrypt hash and email has a unique index. Never share connection credentials or password hashes.

The referenced problem-statement PDF was unavailable during this review; the supplied written requirements were used.
