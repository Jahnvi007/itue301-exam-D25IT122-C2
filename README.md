# MediSlot

MediSlot is a clinic appointment booking application for patients and doctors.

**Tech stack:** React, Vite, React Router, Express 5, MongoDB, Mongoose 9, JSON Web Tokens, bcryptjs, node-cache.

## Run the backend

From the repository root, run these commands in PowerShell:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set `PORT`, `MONGO_URI`, and `JWT_SECRET`. Keep `.env` private; do not commit it.

```powershell
node seed.js
npm run dev
```

To create a doctor login, register a user normally, change that user's role to `"doctor"` in MongoDB Atlas or Compass, then log in again.

## Run the frontend

In another terminal, from the repository root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Set `VITE_API_URL=http://localhost:5000` in `frontend/.env`, then run:

```powershell
npm run dev
```

## API endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/doctors` | Public |
| PATCH | `/api/v1/doctors/:id` | Doctor |
| POST | `/api/v1/appointments` | Patient |
| GET | `/api/v1/appointments/my` | Patient |
| PATCH | `/api/v1/appointments/:id/cancel` | Authenticated patient; own appointment only |
| PATCH | `/api/v1/appointments/:id/status` | Doctor |

## Performance evidence – lazy loading

| Build | Main JS bundle size (kB) |
|---|---:|
| Before lazy loading | ____ |
| After lazy loading | ____ |

## REST maturity (Richardson Maturity Model)

The API reaches **Level 2**: it uses separate resources, proper HTTP verbs, and meaningful status codes (200, 201, 400, 401, 403, 404, 409).
It does not reach Level 3 because responses contain no hypermedia (HATEOAS) links.

## Cache timing (GET /api/v1/doctors)

| Request # | X-Cache | Time (ms) |
|---|---|---:|
| 1 | MISS | ____ |
| 2 | MISS | ____ |
| 3 | MISS | ____ |
| Average (MISS) | MISS | ____ |
| 1 | HIT | ____ |
| 2 | HIT | ____ |
| 3 | HIT | ____ |
| Average (HIT) | HIT | ____ |

I will complete the request times and averages after measuring the endpoint.

## Scaling analysis

- With 3 instances behind a load balancer, each process has its own node-cache, so availability can become stale and invalidation clears only one copy; use shared Redis with a TTL and centralized invalidation.
- The in-process EventEmitter only delivers events inside the instance that handled the request, and its reminder is lost if that instance crashes; use a durable broker such as RabbitMQ, SQS, or a BullMQ/Redis queue with workers.
- The `findOne`-then-create slot check can race across instances; use a unique partial compound index on `{ doctorId, date, timeSlot }` where status is not `"cancelled"` (or an atomic upsert/transaction) so the database rejects the second booking and the API returns 409.
- For stateless design, instances should keep no state in memory so any instance can serve any request; shared state belongs in external services such as the database, Redis, and a queue.
