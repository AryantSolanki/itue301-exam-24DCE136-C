# SwiftParcel Frontend

## Performance Comparison

| Build | Main JavaScript Bundle Size |
|---|---:|
| Before Lazy Loading | 261.91 kB |
| After Lazy Loading | 326.05 kB |

The after-lazy build also generated a separate `AgentPanel-C8UZc354.js` chunk of 0.29 kB.

## Run the Frontend

In terminal 1:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

The backend base URL is configured in `frontend/.env`:

```text
VITE_API_URL=http://localhost:5000
```

## Run the Backend

In terminal 2, start the Express server from the directory containing its source:

```powershell
cd backend
npm install
npm run dev
```

The backend is implemented in `backend/` and provides:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/parcels`
- `GET /api/v1/parcels/my`
- `PATCH /api/v1/parcels/:id/cancel`

MongoDB must be running locally at `mongodb://127.0.0.1:27017/swiftparcel`. Update `backend/.env` if needed.

Create test users through the registration endpoint:

```powershell
$customer = @{
    name = "Test Customer"
    email = "customer@example.com"
    password = "password123"
    role = "customer"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/v1/auth/register" -ContentType "application/json" -Body $customer

$agent = @{
    name = "Test Agent"
    email = "agent@example.com"
    password = "password123"
    role = "agent"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/v1/auth/register" -ContentType "application/json" -Body $agent
```

## Capture the Required Screenshots

### Build and Lazy Chunk

1. Run `npm run build` in `frontend`.
2. Capture the terminal output showing `dist/assets/index-BVHTdVBj.js` and `dist/assets/AgentPanel-C8UZc354.js`.

### Network Throttling

1. Open Chrome DevTools and select the Network tab.
2. Enable the `Slow 3G` network-throttling preset.
3. Reload `http://localhost:5173` and confirm the AgentPanel chunk is not initially downloaded.
4. Log in as an agent or navigate to `/agent`.
5. Capture the new `AgentPanel-*.js` request in the Network tab.

## Test Task 2

1. Log in as a customer and open Book Parcel.
2. Submit the form and verify that the tracking ID displayed is returned by `POST /api/v1/parcels`.
3. Open My Parcels and verify `GET /api/v1/parcels/my` loads MongoDB data.
4. Change the status filter and verify filtering is instant and no new request is sent.
5. Cancel a parcel whose status is `booked`.
6. Verify the card status changes to `cancelled` without fetching all parcels again.
7. Log in as an agent and open `/agent`.
8. Log in as a customer and verify `/agent` redirects to `/my-parcels`.
9. Trigger an expired or missing token response and verify logout redirects to `/`.
