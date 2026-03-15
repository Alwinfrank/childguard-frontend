# ChildGuard Frontend

React + TypeScript + Vite frontend for the Missing Child Identification System.

## Stack

- React 19
- TypeScript
- Vite
- React Router
- Axios
- Leaflet / React Leaflet

## Environment

Create a `.env` file from `.env.example`.

Required variables:

```env
VITE_API_BASE_URL=http://localhost:8081
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

`VITE_API_BASE_URL` must point to the deployed Spring Boot backend.

## Local Development

```bash
npm install
npm run dev
```

Default local URL:

```text
http://localhost:5173
```

## Production Build

```bash
npm run build
```

Preview the built app:

```bash
npm run preview
```

## Deployment Notes

This frontend is a single-page application using `BrowserRouter`, so the host must rewrite unknown routes to `index.html`.

Included helpers:

- `vercel.json` for Vercel SPA rewrites
- `public/_redirects` for Netlify SPA rewrites

## Backend Requirements

The frontend expects these backend services:

- Spring Boot API
- JWT authentication
- Reverse geocoding endpoint
- Match engine endpoints
- Found/missing child CRUD endpoints

The deployed backend must also be configured with the correct CORS origins for the deployed frontend URL.

## AI / Face Engine

The frontend does not talk directly to the CNN face engine. It calls the Spring Boot backend, and the backend communicates with the face engine service.

That means deployment is typically:

1. Frontend deployed as static site
2. Spring Boot backend deployed as API service
3. Python face engine deployed as separate service

## Current Deployment Checklist

- Replace localhost API base URL with deployed backend URL in `.env`
- Configure CORS in backend
- Serve uploaded files from backend for image URLs
- Add SPA route rewrites on the frontend host
- Deploy the Python face engine separately and wire the backend to it
