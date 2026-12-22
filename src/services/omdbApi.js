const OMDB_BASE = 'https://www.omdbapi.com/';

function createFallbackPoster(title = 'No Poster') {
  const rawTitle = String(title || 'No Poster');
  const trimmedTitle =
    rawTitle.length > 22 ? `${rawTitle.slice(0, 21).trimEnd()}…` : rawTitle;
  const safeTitle = trimmedTitle
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 445" width="300" height="445">
      <rect width="300" height="445" fill="#1d212b" />
      <rect x="20" y="20" width="260" height="405" rx="8" fill="none" stroke="#e5b341" stroke-opacity="0.3" stroke-width="1.5" />
      <circle cx="150" cy="185" r="42" fill="#e5b341" fill-opacity="0.12" />
      <path d="M138 168 L174 185 L138 202 Z" fill="#e5b341" />
      <text x="150" y="270" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#e5e7eb">${safeTitle}</text>
      <text x="150" y="294" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" letter-spacing="1.8" fill="#9ca3af">POSTER UNAVAILABLE</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getPosterSrc(posterUrl, title) {
  if (!posterUrl || posterUrl === 'N/A') {
    return createFallbackPoster(title);
  }
  // Upgrade http:// OMDb poster links to https:// to avoid mixed-content blocks
  return String(posterUrl).replace(/^http:\/\//i, 'https://');
}

export { createFallbackPoster };

function ensureApiKey(apiKey) {
  const trimmed = (apiKey || '').trim();
  if (!trimmed || trimmed === 'your_omdb_api_key_here') {
    const err = new Error(
      'OMDb API key is not configured yet. Add VITE_OMDB_API_KEY in .env or enter a session key below.'
    );
    err.code = 'MISSING_KEY';
    throw err;
  }
  return trimmed;
}

function handleOmdbPayloadError(payload) {
  const message = payload?.Error || 'Unable to load data from OMDb.';
  const err = new Error(message);
  if (/invalid api key/i.test(message)) {
    err.code = 'INVALID_KEY';
  } else if (/not found/i.test(message)) {
    err.code = 'NOT_FOUND';
  } else if (/too many results/i.test(message)) {
    err.code = 'TOO_MANY';
  } else {
    err.code = 'OMDB_ERROR';
  }
  return err;
}

async function fetchOmdbJson(params, signal) {
  let response;
  try {
    response = await fetch(`${OMDB_BASE}?${params.toString()}`, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    const netErr = new Error(
      'Network error while contacting OMDb API. Check your connection and retry.'
    );
    netErr.code = 'NETWORK_ERROR';
    throw netErr;
  }

  if (response.status === 401) {
    const authErr = new Error('Invalid OMDb API key (HTTP 401).');
    authErr.code = 'INVALID_KEY';
    throw authErr;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    const parseErr = new Error(
      `Unexpected non-JSON response from OMDb (HTTP ${response.status}).`
    );
    parseErr.code = 'OMDB_ERROR';
    throw parseErr;
  }

  if (!response.ok || data?.Response === 'False') {
    throw handleOmdbPayloadError(data);
  }
  return data;
}

export async function searchMovies({ query, type, page = 1, apiKey, signal }) {
  const key = ensureApiKey(apiKey);
  const params = new URLSearchParams({
    apikey: key,
    s: query.trim(),
    page: String(page),
  });
  if (type && type !== 'all') {
    params.set('type', type);
  }

  const data = await fetchOmdbJson(params, signal);
  return {
    items: Array.isArray(data.Search) ? data.Search : [],
    totalResults: Number(data.totalResults || 0),
  };
}

export async function fetchMovieDetails({ imdbID, apiKey, signal }) {
  const key = ensureApiKey(apiKey);
  const params = new URLSearchParams({
    apikey: key,
    i: imdbID,
    plot: 'full',
  });
  return fetchOmdbJson(params, signal);
}
