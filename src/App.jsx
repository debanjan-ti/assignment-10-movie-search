import { useEffect, useRef, useState } from 'react';
import { useDebounce } from './hooks/useDebounce.js';
import { fetchMovieDetails, searchMovies } from './services/omdbApi.js';
import MovieCard from './components/MovieCard.jsx';
import MovieDetailsModal from './components/MovieDetailsModal.jsx';
import Pagination from './components/Pagination.jsx';

const FAVORITES_KEY = 'cinevault_favorites_v1';
const SESSION_KEY_NAME = 'omdb_session_api_key';

function App() {
  const [searchText, setSearchText] = useState('');
  const [mediaType, setMediaType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'favorites'

  const [sessionApiKey, setSessionApiKey] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY_NAME) || '';
    } catch {
      return '';
    }
  });
  const [keyInput, setKeyInput] = useState('');

  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  const detailsControllerRef = useRef(null);
  const prevSearchKeyRef = useRef('');

  const trimmedInput = searchText.trim();
  const debouncedInput = useDebounce(trimmedInput, 500);
  // Immediately clear results when input is cleared (no 500ms stale wait)
  const effectiveQuery = trimmedInput ? debouncedInput : '';

  const envApiKey = import.meta.env.VITE_OMDB_API_KEY || '';
  const activeApiKey = sessionApiKey || envApiKey;
  const hasApiKey =
    Boolean(activeApiKey.trim()) &&
    activeApiKey.trim() !== 'your_omdb_api_key_here';

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    return () => detailsControllerRef.current?.abort();
  }, []);

  // Debounced search fetch — avoids wasted fetch on stale page when query/type changes
  useEffect(() => {
    if (activeTab !== 'search') return undefined;

    if (!effectiveQuery) {
      prevSearchKeyRef.current = '';
      setMovies([]);
      setTotalResults(0);
      setError(null);
      setLoading(false);
      return undefined;
    }

    const searchKey = `${effectiveQuery}|${mediaType}`;
    if (prevSearchKeyRef.current && prevSearchKeyRef.current !== searchKey && currentPage !== 1) {
      prevSearchKeyRef.current = searchKey;
      setCurrentPage(1);
      return undefined;
    }
    prevSearchKeyRef.current = searchKey;

    const controller = new AbortController();

    async function runSearch() {
      setLoading(true);
      setError(null);
      try {
        const result = await searchMovies({
          query: effectiveQuery,
          type: mediaType,
          page: currentPage,
          apiKey: activeApiKey,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setMovies(result.items);
        setTotalResults(result.totalResults);
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) return;
        setMovies([]);
        setTotalResults(0);
        setError({
          code: err.code || 'OMDB_ERROR',
          message: err.message,
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    runSearch();
    return () => controller.abort();
  }, [effectiveQuery, mediaType, currentPage, activeApiKey, activeTab]);

  const handleOpenDetails = async (imdbID, fallbackSummary) => {
    detailsControllerRef.current?.abort();
    const controller = new AbortController();
    detailsControllerRef.current = controller;

    setSelectedId(imdbID);
    setDetails(null);
    setDetailsError('');
    setDetailsLoading(true);

    try {
      const data = await fetchMovieDetails({
        imdbID,
        apiKey: activeApiKey,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setDetails(data);
    } catch (err) {
      if (err.name === 'AbortError' || controller.signal.aborted) return;
      if (fallbackSummary && err.code === 'MISSING_KEY') {
        setDetails({
          ...fallbackSummary,
          Plot: 'Add your OMDb API key to fetch full plot, cast, runtime, and ratings.',
          Ratings: [],
        });
      } else {
        setDetailsError(err.message || 'Unable to load details.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setDetailsLoading(false);
      }
    }
  };

  const handleCloseDetails = () => {
    detailsControllerRef.current?.abort();
    detailsControllerRef.current = null;
    setSelectedId(null);
    setDetails(null);
    setDetailsError('');
    setDetailsLoading(false);
  };

  const handleToggleFavorite = (movie) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.imdbID === movie.imdbID);
      if (exists) {
        return prev.filter((item) => item.imdbID !== movie.imdbID);
      }
      return [
        {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Type: movie.Type,
          Poster: movie.Poster,
        },
        ...prev,
      ];
    });
  };

  const isMovieFavorite = (imdbID) =>
    favorites.some((item) => item.imdbID === imdbID);

  const handleSaveSessionKey = (event) => {
    event.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    setSessionApiKey(trimmed);
    setKeyInput('');
    setError(null);
    try {
      sessionStorage.setItem(SESSION_KEY_NAME, trimmed);
    } catch {
      // ignore storage errors
    }
  };

  const handleClearSessionKey = () => {
    setSessionApiKey('');
    setError(null);
    try {
      sessionStorage.removeItem(SESSION_KEY_NAME);
    } catch {
      // ignore storage errors
    }
  };

  const totalPages = Math.min(100, Math.ceil(totalResults / 10));

  return (
    <div className="cinema-shell">
      <header className="cinema-header">
        <div className="container header-inner">
          <div className="brand">
            <span className="brand-reel" aria-hidden="true">&#9733;</span>
            <div>
              <h1>CineVault</h1>
              <p>OMDb Movie Discovery &amp; Ratings</p>
            </div>
          </div>

          <div className="nav-tabs" role="group" aria-label="Views">
            <button
              type="button"
              aria-pressed={activeTab === 'search'}
              className={activeTab === 'search' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('search')}
            >
              Discover
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'favorites'}
              className={activeTab === 'favorites' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('favorites')}
            >
              Favorites <span className="fav-count">{favorites.length}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container main-area">
        {!hasApiKey && (
          <section className="key-banner" aria-label="OMDb API key configuration">
            <div>
              <h2>OMDb API Key Required</h2>
              <p>
                Get a free key from{' '}
                <a
                  href="https://www.omdbapi.com/apikey.aspx"
                  target="_blank"
                  rel="noreferrer"
                >
                  omdbapi.com/apikey.aspx
                </a>
                , then add <code>VITE_OMDB_API_KEY</code> in <code>.env</code> or
                paste it here for this session.
              </p>
            </div>
            <form className="key-inline-form" onSubmit={handleSaveSessionKey}>
              <input
                type="password"
                autoComplete="off"
                aria-label="OMDb API key"
                placeholder="Paste OMDb API key..."
                value={keyInput}
                onChange={(event) => setKeyInput(event.target.value)}
              />
              <button type="submit" className="btn btn-gold">
                Activate
              </button>
            </form>
          </section>
        )}

        {activeTab === 'search' ? (
          <>
            <section className="search-strip" aria-label="Movie search controls">
              <div className="search-input-wrap">
                <input
                  type="search"
                  aria-label="Search movies, series, or episodes"
                  placeholder="Search movies, series, or episodes (500ms debounced)..."
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                />
              </div>
              <select
                aria-label="Filter by media type"
                value={mediaType}
                onChange={(event) => {
                  setMediaType(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Types</option>
                <option value="movie">Movies</option>
                <option value="series">Series</option>
                <option value="episode">Episodes</option>
              </select>
            </section>

            {!effectiveQuery ? (
              <div className="cinema-empty">
                <span className="empty-star" aria-hidden="true">&#127916;</span>
                <h2>Search the film archive</h2>
                <p>
                  Start typing any movie or series title above. Requests are
                  automatically debounced by 500ms to optimize OMDb API calls.
                </p>
              </div>
            ) : loading ? (
              <div className="cinema-empty" role="status">
                <div className="spinner" aria-hidden="true" />
                <p>Searching OMDb for &ldquo;{effectiveQuery}&rdquo;...</p>
              </div>
            ) : error ? (
              <div className="cinema-empty error-state" role="alert">
                <h2>
                  {error.code === 'NOT_FOUND'
                    ? 'No matching titles'
                    : 'Search unavailable'}
                </h2>
                <p>{error.message}</p>
                {error.code === 'INVALID_KEY' && sessionApiKey && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleClearSessionKey}
                  >
                    Change Session API Key
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="results-bar">
                  <p>
                    Found <strong>{totalResults.toLocaleString()}</strong>{' '}
                    results for &ldquo;{effectiveQuery}&rdquo;
                    {totalResults > 1000 && ' (showing first 1,000)'}
                  </p>
                  <span>
                    Page {currentPage} of {totalPages || 1}
                  </span>
                </div>

                <div className="movie-grid">
                  {movies.map((movie) => (
                    <MovieCard
                      key={movie.imdbID}
                      movie={movie}
                      isFavorite={isMovieFavorite(movie.imdbID)}
                      onSelect={handleOpenDetails}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalResults={totalResults}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </>
        ) : (
          <section aria-label="Favorite movies">
            <div className="results-bar">
              <h2>Your Favorites ({favorites.length})</h2>
              <span>Select any saved title to inspect details &amp; ratings</span>
            </div>

            {favorites.length === 0 ? (
              <div className="cinema-empty">
                <span className="empty-star" aria-hidden="true">&#9734;</span>
                <h2>No favorites saved yet</h2>
                <p>
                  Search for a movie and click <strong>Favorite</strong> to keep
                  it here for quick selection later.
                </p>
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={() => setActiveTab('search')}
                >
                  Discover Movies
                </button>
              </div>
            ) : (
              <div className="movie-grid">
                {favorites.map((movie) => (
                  <MovieCard
                    key={movie.imdbID}
                    movie={movie}
                    isFavorite
                    onSelect={handleOpenDetails}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="cinema-footer">
        <p>
          CineVault &middot; Powered by OMDb API &middot; Debounced search (500ms)
          &middot; Favorites stored in <code>localStorage</code>
          {sessionApiKey && (
            <>
              {' · '}
              <button
                type="button"
                className="footer-link-btn"
                onClick={handleClearSessionKey}
              >
                Clear session API key
              </button>
            </>
          )}
        </p>
      </footer>

      {selectedId && (
        <MovieDetailsModal
          movie={details}
          loading={detailsLoading}
          error={detailsError}
          isFavorite={isMovieFavorite(selectedId)}
          onToggleFavorite={handleToggleFavorite}
          onClose={handleCloseDetails}
        />
      )}
    </div>
  );
}

export default App;
