# CineBook | Docker Compose, Render and Vercel deployment

## Frontend design
The frontend uses a simple, clean dark layout with a restrained amber accent, straightforward navigation, a compact welcome section, search, and clear Now Showing / Coming Soon movie grids. Existing booking and account pages are retained.

## 1. Requirements
- Docker Desktop or Docker Engine with Docker Compose v2.
- For a public deployment, a host with ports 80/443 available and a TLS reverse proxy such as Caddy or Traefik.

## 2. Configure environment variables
From the project root (the folder containing `compose.yaml`), copy `.env.example` to `.env`. Replace `MONGO_INITDB_ROOT_PASSWORD` with a long random URL-safe password and `JWT_SECRET` with a different random secret of at least 32 characters. Do not commit `.env`.

The Compose stack includes MongoDB with a persistent Docker volume. To use an external managed MongoDB, replace the `MONGODB_URI` value in the `backend` service in `compose.yaml` and remove the `mongodb` service and its dependency.

## 3. Run with Docker Compose
```powershell
Copy-Item .env.example .env
# Edit .env and replace the placeholder secrets before starting.
docker compose up --build -d
docker compose ps
```

Open the app at http://localhost:5173. Nginx serves the frontend and forwards `/api` requests to the backend, so the browser uses the same origin and no public backend port or CORS setup is needed. The API health check is at http://localhost:5173/api/health.

Set `FRONTEND_PORT` in `.env` to change the host port. For public access, point a domain and TLS reverse proxy at that port, set `CLIENT_URL` to the public frontend origin, and restrict inbound network access to the proxy.

Useful commands:
```powershell
docker compose logs -f
docker compose logs -f backend
docker compose down
# Keep the database volume when stopping the stack. To erase all MongoDB data:
docker compose down --volumes
# Rebuild after changing source:
docker compose up --build -d
```

## 4. Deploy backend to Render
1. Push the project to a GitHub repository.
2. In Render, create **New + > Web Service**, connect the repository.
3. Set **Root Directory** to `backend`.
4. Runtime: Node. Build command: `npm ci`. Start command: `npm start`.
5. Add environment variables:
   - `NODE_ENV` = `production`
   - `PORT` = `10000` (Render may inject its own port; the app reads `PORT`)
   - `MONGODB_URI` = your Atlas URI
   - `JWT_SECRET` = a long random secret
   - `CLIENT_URL` = your deployed Vercel frontend origin, e.g. `https://your-app.vercel.app` (no trailing slash)
6. Deploy and verify `https://YOUR-RENDER-SERVICE.onrender.com/api/health` returns a healthy response.

You can alternatively use the included `render.yaml` Blueprint and then fill the secret values in Render.

## 5. Deploy frontend to Vercel
1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add environment variable `VITE_API_URL` = `https://YOUR-RENDER-SERVICE.onrender.com/api`.
5. Deploy. The root `vercel.json` contains an SPA fallback; if your Vercel project root is `frontend`, also add this `frontend/vercel.json` (already included) so refreshes on nested routes work.
6. Copy the final Vercel origin into Render's `CLIENT_URL`, save, and redeploy the backend.

## 6. Deployment notes
- `VITE_API_URL` is embedded at frontend build time for standalone frontend deployments. The Docker Compose frontend uses `/api` and proxies requests to the backend container.
- CORS allows the exact `CLIENT_URL` origin. Set it to the Vercel domain, not the API URL.
- Keep MongoDB credentials and JWT secrets only in Render environment settings / local `.env`; never put them in frontend variables or Git.
- For a custom Vercel domain, update Render `CLIENT_URL` to that domain.
- For a self-hosted deployment, use Docker Compose. Alternatively, deploy the Node API on Render and the Vite frontend on Vercel as above.
