# SwiftParcel Backend

## Setup

```powershell
cd backend
npm install
npm run dev
```

MongoDB must be running locally. The server starts at `http://localhost:5000`.

## Environment Variables

| Variable | Example | Purpose |
|---|---|---|
| PORT | 5000 | Express server port |
| MONGO_URI | mongodb://127.0.0.1:27017/swiftparcel | MongoDB connection |
| JWT_SECRET | a-private-secret | JWT signing secret |

## Task 4 Hub Seeding

```powershell
npm run seed:hubs
```

This creates Ahmedabad, Mumbai, and Delhi hubs. Delhi is seeded as non-operational.

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/hubs` | Public |
| PATCH | `/api/v1/hubs/:id` | Agent |
| POST | `/api/v1/parcels` | Customer |
| GET | `/api/v1/parcels/my` | Customer |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner customer |
| PATCH | `/api/v1/parcels/:id/status` | Agent |

## Postman / Thunder Client Testing

1. Register a customer with `POST /api/v1/auth/register` using `name`, `email`, and `password`. A supplied `role` is ignored.
2. Login with `POST /api/v1/auth/login` using `email` and `password`.
3. Copy the returned JWT and send `Authorization: Bearer <token>` for protected requests.
4. Customer: create a parcel with `originHub`, `destinationCity`, `weightKg`, and `serviceType`.
5. Customer: fetch parcels with `GET /api/v1/parcels/my`.
6. Customer: cancel only the owner's parcel with `PATCH /api/v1/parcels/:id/cancel`.
7. Public: fetch hubs with `GET /api/v1/hubs`.
8. Create an agent directly in MongoDB, set `role: "agent"`, then login for agent access.
9. Agent: toggle a hub with `PATCH /api/v1/hubs/:id`.
10. Agent: advance a parcel with `PATCH /api/v1/parcels/:id/status`.

Invalid tokens return `401`. Unauthorized roles return `403`. Validation failures return `400`. Missing resources return `404`. Duplicate users return `409`.

## Richardson Maturity Model

The API is Level 2.

It uses resource-based URLs and HTTP verbs/status codes for CRUD-like operations. It does not implement HATEOAS links that would be required for Level 3.
