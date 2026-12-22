# Assignment 10 — Movie Search Application

A cinematic movie discovery app (*CineVault*) powered by the **OMDb API** with debounced search, detailed ratings, pagination, and `localStorage` Favorites.

## Live Demo
- **Deployment:** https://debanjan-ti.github.io/assignment-10-movie-search/
- **Repository:** https://github.com/debanjan-ti/assignment-10-movie-search

## Features
- **500ms debounced search** (`useDebounce` hook) with `AbortController` to cancel stale API requests
- Media type filter (`All`, `Movies`, `Series`, `Episodes`)
- **Movie Details Modal** with full plot, genre chips, runtime, director, writer, cast, language, awards, and box office
- Multi-source **Ratings** display (IMDb, Rotten Tomatoes, Metacritic)
- Poster rendering with automatic SVG fallback when posters are unavailable
- **Pagination** (10 results per page from OMDb)
- **Favorites** tab persisted in `localStorage` — add, remove, and select any saved title to inspect full details

## API Key Setup
1. Request a free key at [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx).
2. Add it to `.env`:
   ```env
   VITE_OMDB_API_KEY=your_actual_omdb_key
   ```
3. Restart `npm run dev`.

> On the live demo site, you can also paste your OMDb API key directly into the in-app setup banner for the current browser session (`sessionStorage`).

## Tech Stack
- React 18
- OMDb API
- Vite 6

## Run Locally
```bash
npm install
npm run dev
```
