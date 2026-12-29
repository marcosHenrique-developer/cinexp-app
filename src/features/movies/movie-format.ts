import type { ExternalRating, PopularMovie } from "@/features/movies/movie-service";

export function ratingOf(movie: PopularMovie, source: ExternalRating["source"]) {
  return movie.externalRatings.find((rating) => rating.source === source);
}

export function scoreLabel(source: "IMDb" | "TMDB", score: number) {
  return `${source} ${score.toFixed(1)}`;
}

export function formatRuntime(minutes: number | null) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}min`;
  return `${hours}h ${rest.toString().padStart(2, "0")}m`;
}

export function movieMeta(movie: PopularMovie) {
  const genres = movie.genres.map((genre) => genre.label).join(", ");
  return [movie.releaseYear, genres, formatRuntime(movie.runtime)]
    .filter(Boolean)
    .join(" · ");
}

export function detailLine(
  movie: Pick<PopularMovie, "releaseYear" | "runtime">,
  director: string | null,
) {
  return [movie.releaseYear, director ? `Dir. ${director}` : null, formatRuntime(movie.runtime)]
    .filter(Boolean)
    .join(" · ");
}

export function genreLine(movie: Pick<PopularMovie, "genres">) {
  return movie.genres.map((genre) => genre.label).join(" · ");
}

export function starLabel(score: number) {
  return `${score.toFixed(1)} ★`;
}

export function relativeTime(iso: string) {
  const delta = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(delta)) return "";
  const minutes = Math.round(delta / 60_000);
  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes}min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.round(hours / 24);
  if (days === 1) return "ontem";
  return `há ${days}d`;
}
