# Incident Tracker

COMP229 Incident Tracker. The React frontend uses the Express and MongoDB API for account registration, sign-in, profile management, and incident reporting and management.

## Run locally

Use Node.js 22.12 or newer and start MongoDB on port 27017. From the workspace root in the VS Code PowerShell terminal, run:

```powershell
npm.cmd ci
if (!(Test-Path -LiteralPath .env)) {
  node -e "const fs=require('node:fs'), crypto=require('node:crypto'); fs.writeFileSync('.env', fs.readFileSync('.env.example','utf8').replace('JWT_SECRET=', 'JWT_SECRET='+crypto.randomBytes(48).toString('hex')), {flag:'wx'});"
}
npm.cmd start
```

The setup command creates `.env` only if it is missing. Edit `MONGODB_URI` there if your MongoDB instance uses a different address or database. Keep `.env` local. With default settings, check [API health](http://127.0.0.1:3000/api/health). If it returns `{"status":"ok"}` before startup, the API is already running.

Leave the API running. In a second PowerShell terminal from the workspace root, run:

```powershell
npm.cmd run dev:web
```

Open [Incident Tracker](http://127.0.0.1:5173). The Vite development server forwards `/api` requests to Express using `HOST` and `PORT` from the root `.env`. Choose **Sign up** to register or **Sign in** to use an existing account. If `.env.demo` exists, it contains a local demo account.

- **Incidents** lists your records and includes the report form. Open an incident title to view, edit, or delete it.
- **Users** lists registered display names. Select **Manage your account** or **My Profile** to view, update, or delete your account.
- **Sign Out** clears the bearer token from the current browser tab and returns you to sign-in. The API's issued tokens expire after one hour.

Run `npm.cmd run build:web` to build the frontend into `frontend/dist`.

Run `npm.cmd test` in another terminal. Tests use local MongoDB by default and create and remove a uniquely named test database. Set `TEST_MONGODB_URI` to a dedicated test MongoDB server if necessary.

## API

| Method | Path | Access | Success |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | 200 |
| POST | `/api/users/signup` | Public | 201 |
| POST | `/api/users/signin` | Public | 200 |
| GET | `/api/users` | Signed in | 200 |
| GET | `/api/users/me` | Signed-in account | 200 |
| GET | `/api/users/:id` | Same account | 200 |
| PATCH | `/api/users/:id` | Same account | 200 |
| DELETE | `/api/users/:id` | Same account | 204 |
| POST | `/api/incidents` | Signed-in account | 201 |
| GET | `/api/incidents` | Signed-in account | 200 |
| GET | `/api/incidents/:id` | Incident owner | 200 |
| PATCH | `/api/incidents/:id` | Incident owner | 200 |
| DELETE | `/api/incidents/:id` | Incident owner | 204 |

- Sign-up takes `name`, `email` and `password`; sign-in takes `email` and `password`. Passwords have 8–128 characters and are stored as salted hashes. An email can identify only one account.
- Send `Authorization: Bearer <token>` on protected requests. Sign-in tokens expire after one hour. Account PATCH supports `name` and `email`. Account deletion removes login access immediately. Existing incident records are retained under the deleted account ID and become inaccessible through the API.
- The user directory returns display names and account IDs. Email addresses are available through the signed-in user's own profile.
- Incident creation requires `title` and `description`. Optional `severity` is `low`, `medium` (default), `high` or `critical`. Optional `status` is `open` (default), `in_progress`, `resolved` or `closed`. Incident PATCH accepts any subset of these four fields. The API derives the owner from the signed-in account.
- Ownership is enforced on single-incident reads, updates and deletes. An unavailable incident returns 404. The incident list contains only the caller's records, newest first.

Import [Incident Tracker.postman_collection.json](postman/Incident%20Tracker.postman_collection.json) into Postman and use the [request and screenshot guide](docs/postman-demo.md).
