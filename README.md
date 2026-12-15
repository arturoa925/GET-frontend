# GET

A quiet place for developers to **learn in public** — share insights, snippets, links, and polls with the community.

## Features

- **Public feed** — sort by Latest or Top; filter by For you, Following, or Topics
- **Compose** — multi-page insights with layouts, markdown, topics, and optional polls
- **Topics** — curated full-stack, AI, and iOS presets; custom tags allowed per post only
- **Profiles** — public profiles, activity, follow with email alerts, settings
- **Auth** — email signup/login, plus **Google** and **GitHub**
- **Social** — likes, comments, and poll votes (signed-in users only)

## Pair with the backend

This app talks to [GET-backend](https://github.com/kalisurf3r/GET-backend) (local `get-backend` on port `3004`). Run both together.

| Environment | API base |
| ----------- | -------- |
| Local | `http://127.0.0.1:3004` |
| Production | `https://get-backend.onrender.com` |

Configured in `src/components/Config.jsx`.

## Setup

```bash
npm i
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Scripts

| Command | What it does |
| ------- | ------------ |
| `npm run dev` | Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |

## Auth notes

- Guests can browse the feed and profiles.
- Commenting, liking, voting, and publishing require an account.
- First-time Google/GitHub sign-in can optionally pick interests before entering the feed.
- OAuth is handled by the backend (`/auth/google`, `/auth/github`).

## Help

Reach out via the email on my [GitHub profile](https://github.com/kalisurf3r).
