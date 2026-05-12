# cue

> Tell us the occasion. We'll make the playlist.

A web app that generates Spotify playlists from natural-language occasion descriptions. Type *"solidcore class, 50 minutes, 7am"* or *"dinner party for 6, jazz-leaning, lasts 3 hours"* and get a curated 25-track playlist with album art and one-click open-in-Spotify links per song.

Most music apps organize music by genre, mood, or artist — the metadata they have. Cue organizes by **occasion** — the way humans actually decide what to listen to.

## How it works

1. You describe the occasion in plain English
2. Claude (Anthropic API) generates a tracklist that fits the energy, duration, and arc of the occasion
3. Each track is verified against Spotify's catalog and enriched with album art and play links
4. Tracks not on Spotify are filtered out so the final playlist is always playable

## Stack

- **Frontend:** Next.js 16 (App Router) · React · TypeScript · Tailwind CSS
- **AI:** Anthropic Claude API (`claude-sonnet-4-6`)
- **Music data:** Spotify Web API (Client Credentials flow — no user login required)
- **Hosting:** Vercel

## Why this design

- **No login required.** Cue uses Spotify's app-only auth to search the catalog. You don't have to authorize anything — just type and generate.
- **AI as the brain, Spotify as the library.** Claude knows music and pacing. Spotify has the URIs and album art. They're separated cleanly.
- **Over-generate, then filter.** Claude returns 40 tracks; Spotify search filters down to ~25 verified ones. The result is reliably playable.

## Local development

You'll need a [Spotify Developer app](https://developer.spotify.com/dashboard) and an [Anthropic API key](https://console.anthropic.com).

```bash
git clone https://github.com/katherinerulanmiller/cue.git
cd cue
npm install
```

Create `.env.local` in the project root:

```
ANTHROPIC_API_KEY=sk-ant-...
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
```

Run the dev server:

```bash
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## About

Built by [Katie Miller](https://github.com/katherinerulanmiller) — a personal project exploring AI-native interfaces for everyday tasks.
