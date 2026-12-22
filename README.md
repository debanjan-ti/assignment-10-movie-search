# Assignment 10 — Movie Search Application (OMDb API)

Debounced movie search application built with React and the **OMDb API**, featuring live debounced search with `AbortController`, full movie details & ratings, poster fallbacks, pagination, and `localStorage`-persisted Favorites.

## Setup
1. Request a free API key at [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx).
2. Add it to `.env`:
   ```env
   VITE_OMDB_API_KEY=your_actual_omdb_key
   ```
3. Run:
   ```bash
   npm install
   npm run dev
   ```
   (You can also paste the key directly in the in-app setup panel for the current browser session.)
