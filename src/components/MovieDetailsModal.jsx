import { useEffect, useRef } from 'react';
import { createFallbackPoster, getPosterSrc } from '../services/omdbApi.js';

function getFocusable(container) {
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);
}

function MovieDetailsModal({
  movie,
  loading,
  error,
  isFavorite,
  onToggleFavorite,
  onClose,
}) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const startedOnBackdropRef = useRef(false);
  onCloseRef.current = onClose;

  useEffect(() => {
    const prevActive = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = getFocusable(panelRef.current);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (prevActive && typeof prevActive.focus === 'function') {
        prevActive.focus();
      }
    };
  }, []);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={movie?.Title ? 'movie-modal-title' : undefined}
      aria-label={!movie?.Title ? 'Movie details' : undefined}
      onMouseDown={(event) => {
        startedOnBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (startedOnBackdropRef.current && event.target === event.currentTarget) {
          onClose();
        }
        startedOnBackdropRef.current = false;
      }}
    >
      <div ref={panelRef} className="modal-panel">
        <button
          ref={closeBtnRef}
          type="button"
          className="modal-close"
          aria-label="Close movie details"
          onClick={onClose}
        >
          &times;
        </button>

        {loading && (
          <div className="modal-state">
            <div className="spinner" aria-hidden="true" />
            <p>Loading movie details and ratings...</p>
          </div>
        )}

        {!loading && error && (
          <div className="modal-state">
            <h2>Could not load full details</h2>
            <p className="muted">{error}</p>
          </div>
        )}

        {!loading && !error && movie && (
          <div className="details-layout">
            <div className="details-poster-col">
              <img
                key={movie.imdbID}
                src={getPosterSrc(movie.Poster, movie.Title)}
                alt={`Poster for ${movie.Title}`}
                className="details-poster"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = createFallbackPoster(movie.Title);
                }}
              />
              <button
                type="button"
                className={
                  isFavorite ? 'btn btn-gold btn-full' : 'btn btn-outline btn-full'
                }
                onClick={() =>
                  onToggleFavorite({
                    imdbID: movie.imdbID,
                    Title: movie.Title,
                    Year: movie.Year,
                    Type: movie.Type,
                    Poster: movie.Poster,
                  })
                }
              >
                {isFavorite ? '★ Remove from Favorites' : '☆ Add to Favorites'}
              </button>
            </div>

            <div className="details-info">
              <p className="details-eyebrow">
                {movie.Type} &middot; {movie.Year}
                {movie.Rated && movie.Rated !== 'N/A' ? ` · ${movie.Rated}` : ''}
                {movie.Runtime && movie.Runtime !== 'N/A'
                  ? ` · ${movie.Runtime}`
                  : ''}
              </p>
              <h2 id="movie-modal-title">{movie.Title}</h2>

              {movie.Genre && movie.Genre !== 'N/A' && (
                <div className="genre-chips">
                  {movie.Genre.split(',').map((g) => (
                    <span key={g.trim()} className="genre-chip">
                      {g.trim()}
                    </span>
                  ))}
                </div>
              )}

              {movie.Ratings?.length > 0 && (
                <div className="ratings-row">
                  {movie.Ratings.map((rating) => (
                    <div key={rating.Source} className="rating-card">
                      <span className="rating-source">{rating.Source}</span>
                      <strong className="rating-val">{rating.Value}</strong>
                    </div>
                  ))}
                </div>
              )}

              {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                <p className="imdb-summary">
                  <strong>&#9733; {movie.imdbRating}</strong> / 10 IMDb
                  {movie.imdbVotes && movie.imdbVotes !== 'N/A'
                    ? ` (${movie.imdbVotes} votes)`
                    : ''}
                </p>
              )}

              <p className="details-plot">
                {movie.Plot && movie.Plot !== 'N/A'
                  ? movie.Plot
                  : 'No plot summary available.'}
              </p>

              <dl className="credits-list">
                {movie.Director && movie.Director !== 'N/A' && (
                  <div>
                    <dt>Director</dt>
                    <dd>{movie.Director}</dd>
                  </div>
                )}
                {movie.Writer && movie.Writer !== 'N/A' && (
                  <div>
                    <dt>Writer</dt>
                    <dd>{movie.Writer}</dd>
                  </div>
                )}
                {movie.Actors && movie.Actors !== 'N/A' && (
                  <div>
                    <dt>Cast</dt>
                    <dd>{movie.Actors}</dd>
                  </div>
                )}
                {movie.Language && movie.Language !== 'N/A' && (
                  <div>
                    <dt>Language</dt>
                    <dd>{movie.Language}</dd>
                  </div>
                )}
                {movie.Awards && movie.Awards !== 'N/A' && (
                  <div>
                    <dt>Awards</dt>
                    <dd>{movie.Awards}</dd>
                  </div>
                )}
                {movie.BoxOffice && movie.BoxOffice !== 'N/A' && (
                  <div>
                    <dt>Box Office</dt>
                    <dd>{movie.BoxOffice}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MovieDetailsModal;
