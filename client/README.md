# Static portfolio frontend

This directory contains the independent React + TypeScript + Vite frontend. Run `pnpm install` from the repository root, then `pnpm --filter portfolio-frontend dev`. The local Preview proxies `/api` to the API package on port 3001.

Build with `pnpm --filter portfolio-frontend build`; static output is `client/dist`. For production set `VITE_API_BASE_URL` to the public origin of the separate API service at build time. Configure the static host to serve `index.html` for `/skills`, `/certificates`, and certificate-detail paths.
