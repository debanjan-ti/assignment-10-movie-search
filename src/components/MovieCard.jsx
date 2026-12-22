import { createFallbackPoster, getPosterSrc } from '../services/omdbApi.js';

function MovieCard({ movie, isFavorite, onSelect, onToggleFavorite }) {
  return (
    <article className="movie-card">
      <button
        type="button"
        className="poster-btn"
        onClick={() => onSelect(movie.imdbID, movie)}
        aria-label={`View details for ${movie.Title}`}
      >
        <img
          src={getPosterSrc(movie.Poster, movie.Title)}
          alt={`Poster for ${movie.Title}`}
          className="poster-img"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = createFallbackPoster(movie.Title);
          }}
        />
        <span className="media-type-badge">{movie.Type}</span>
      </button>

      <div className="movie-card-body">
        <button
          type="button"
          className="movie-title-btn"
          onClick={() => onSelect(movie.imdbID, movie)}
        >
          {movie.Title}
        </button>

        <div className="movie-card-footer">
          <span className="movie-year">{movie.Year}</span>
          <button
            type="button"
            className={isFavorite ? 'fav-btn active' : 'fav-btn'}
            aria-label={
              isFavorite
                ? `Remove ${movie.Title} from favorites`
                : `Add ${movie.Title} to favorites`
            }
            onClick={() => onToggleFavorite(movie)}
          >
            {isFavorite ? '★ Saved' : '☆ Favorite'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default MovieCard;
