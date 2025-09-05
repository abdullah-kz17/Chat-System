## ChatSystem

Full-stack real-time chat app using React (Vite) with Tailwind + daisyUI, Django + Channels, Postgres, Redis, and Docker. Users enter a simple user ID, can create or join rooms, see history, and exchange messages over WebSockets.

### How It Works (End-to-End)

- Client (React + Vite + Tailwind + daisyUI)
  - On first load, user is prompted for a simple `userId` (stored in `localStorage`).
  - Screens/routes:
    - `LoginPage` (`/`): capture `userId` and redirect to `/rooms`.
    - `RoomsPage` (`/rooms`): lists rooms via REST, allows room creation.
    - `ChatPage` (`/rooms/:roomName`):
      - Loads last 100 messages via REST (`GET /api/rooms/:id/messages/`).
      - Opens a WebSocket to `/ws/chat/:roomName/`.
      - Sending a message posts over WS; server persists and broadcasts to all in the room.
      - UI: modern chat bubbles (daisyUI), your messages on the right, others on the left, avatar initials and timestamps, sticky composer.

- Server (Django + DRF + Channels)
  - REST API (DRF):
    - `POST /api/rooms/` create room `{ name, created_by }`.
    - `GET /api/rooms/` list rooms.
    - `GET /api/rooms/:id/messages/` last 100 messages sorted ascending.
  - WebSockets (Django Channels + Redis channel layer):
    - WS endpoint `/ws/chat/:roomName/` handled by `ChatConsumer`.
    - On WS message `{ userId, content }`, server:
      1) Ensures `Room` exists (creates on-demand if missing).
      2) Saves a `Message` in Postgres.
      3) Broadcasts the message to the room group so all clients receive it instantly.
  - Persistence: Postgres stores `Room` and `Message`. Redis backs the Channels layer for fanout.
  - Served via Daphne ASGI server.

- Docker Compose
  - `db` Postgres 15 with persistent volume.
  - `redis` Redis 7.
  - `server` Django app, runs `migrate` then Daphne.
  - `client` Vite dev server styled with Tailwind + daisyUI. On start, runs `npm install`, rebuilds `esbuild` for Alpine, and serves on 5173.
  - All services read configuration from the root `.env` file.

### Source Structure

- `server/`
  - `config/` Django project config (settings, urls, asgi, wsgi).
  - `chat/` app: `models.py` (Room, Message), `views.py` (DRF viewsets), `serializers.py`, `routing.py`, `ws_consumers.py` (Channels consumer), `urls.py` (router), `migrations/`.
  - `requirements.txt`, `Dockerfile`, `manage.py`.
- `client/`
  - `src/main.jsx` defines routes using `createBrowserRouter`:
    - `/` -> `modules/auth/LoginPage.jsx`
    - `/rooms` -> `modules/rooms/RoomsPage.jsx`
    - `/rooms/:roomName` -> `modules/chat/ChatPage.jsx`
  - `modules/App.jsx` is the shared layout with header and `Outlet`.
  - Tailwind config and CSS; `vite.config.js`; `Dockerfile`.
- `docker-compose.yml` orchestrates all services.

### Prerequisites
- Docker Desktop (with WSL2 on Windows) recommended.

### Environment (.env)
Create a `.env` in the repo root with:
```
POSTGRES_DB=chatsystem
POSTGRES_USER=chatuser
POSTGRES_PASSWORD=chatpass

SECRET_KEY=dev-secret-key-change-me
DEBUG=1
ALLOWED_HOSTS=*
DATABASE_URL=postgres://chatuser:chatpass@db:5432/chatsystem
REDIS_URL=redis://redis:6379/0

VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

Notes:
- The client will also derive API/WS bases from the current hostname if env vars are not provided.
- After editing `.env`, rebuild the client container.

### Run
```
docker compose up --build
```
- Client: http://localhost:5173
- API: http://localhost:8000

Restart only the client (after UI/theme changes):
```
docker compose up -d --build client
docker compose logs -f client
```

### Typical Flow
1) Open client, enter a `userId` (e.g., `alice`).
2) Create a room (e.g., `general`).
3) Open the room in two tabs/browsers with different user IDs to see real-time chat.
4) Messages persist; reloading shows history.

Message delivery detail:
- The sender does not add an optimistic local message; the UI waits for the server echo to avoid duplicates.

### Notes on Routing in Client
- Routing is defined in `client/src/main.jsx` via `createBrowserRouter`.
- `client/src/modules/App.jsx` is the layout component rendered by the root route and contains the header and `Outlet`.

### UI / Theming
- Tailwind is configured in `tailwind.config.js` with the `daisyui` plugin and a custom `chatsystem` dark theme.
- To switch themes (e.g., to light), change `daisyui.darkTheme` or select a different theme in `tailwind.config.js`.

### Troubleshooting
- Client container fails with npm lock mismatch: startup uses `npm install` to reconcile the lockfile.
- Esbuild host/binary mismatch in Alpine: startup runs `npm rebuild esbuild`.
- Recreate containers and rebuild:
```
docker compose rm -f
docker compose up -d --build
docker compose logs -f
```

### Run Without Docker (Advanced)
Match `.env` values in local Postgres/Redis. Then:
```
cd server
pip install -r requirements.txt
python manage.py migrate
daphne -b 0.0.0.0 -p 8000 config.asgi:application

cd ../client
npm install
npm run dev
```


