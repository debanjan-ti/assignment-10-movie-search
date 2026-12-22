import { createFallbackPoster, getPosterSrc } from '../services/omdbApi.js';

function MovieDetailsModal({
  movie,
  loading,
  error,
  isFavorite,
  onToggleFavorite,
  onClose,
}) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Movie details"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <button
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
              <h2>{movie.Title}</h2>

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
