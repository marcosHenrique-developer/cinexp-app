import { apiBaseUrl } from "@/lib/env";
import { supabase } from "@/lib/supabase";

export type MovieGenre = {
  key: string;
  label: string;
};

export type Movie = {
  id: number;
  tmdbId: number;
  imdbId: string | null;
  title: string;
  originalTitle: string | null;
  overview: string | null;
  releaseDate: string | null;
  releaseYear: number | null;
  runtime: number | null;
  genres: MovieGenre[];
  posterUrl: string | null;
  backdropUrl: string | null;
  popularity: number | null;
};

export type MoviePage = {
  limit?: number;
  offset?: number;
};

export type MovieSearch = MoviePage & {
  intent?: "date";
};

export type MovieSearchResult = {
  films: PopularMovie[];
  suggestions: PopularMovie[];
};

export type PopularMovie = Movie & {
  externalRatings: ExternalRating[];
};

export type ExternalRating = {
  source: "tmdb" | "imdb" | "rotten_tomatoes" | "metacritic";
  score: number;
  votes: number | null;
};

export type TmdbReview = {
  author: string;
  username: string | null;
  avatarUrl: string | null;
  rating: number;
  content: string;
  createdAt: string;
  url: string;
};

export type WatchProvider = {
  id: number;
  name: string;
  logoUrl: string | null;
};

export type WatchOffer = {
  region: string;
  link: string | null;
  stream: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
};

export type MovieDetails = Movie & {
  externalRatings: ExternalRating[];
  tmdbReviews: TmdbReview[];
  watch: WatchOffer | null;
  community: {
    averageScore: number | null;
    ratingsCount: number;
    favoritesCount: number;
  };
  me: { favorite: boolean; score: number | null } | null;
};

export type CreditPerson = {
  tmdbId: number;
  name: string;
  profileUrl: string | null;
  character: string | null;
  job: string | null;
  department: string | null;
  episodeCount: number | null;
};

export type MovieCredits = {
  cast: CreditPerson[];
  crew: CreditPerson[];
};

export type MovieComment = {
  id: string;
  body: string;
  createdAt: string;
  user: {
    id: string;
    username: string | null;
    displayName: string | null;
    avatarUrl: string | null;
  };
};

export type ScoredMovie = {
  movie: Movie;
  score: number;
};

export class MovieServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MovieServiceError";
  }
}

/** Lista da página principal. `offset` pula os filmes já lidos. */
export function listPopularMovies(page: MoviePage = {}) {
  return getJson<PopularMovie[]>(`/movies/popular${query(pageParams(page))}`);
}

/** Busca por título. `films` bateu com o texto; `suggestions` é o mesmo clima. */
export function searchMovies(text: string, page: MovieSearch = {}) {
  const q = text.trim();
  if (q.length < 2) {
    throw new MovieServiceError("Digite pelo menos 2 caracteres para buscar.");
  }
  const params = pageParams(page);
  params.set("q", q);
  if (page.intent) params.set("intent", page.intent);
  return getJson<MovieSearchResult>(`/movies/search${query(params)}`);
}

export function getMovie(id: number) {
  return getJson<MovieDetails>(`/movies/${id}`);
}

export function getMovieCredits(id: number) {
  return getJson<MovieCredits>(`/movies/${id}/credits`);
}

export function listSimilarMovies(id: number, page: MoviePage = {}) {
  return getJson<ScoredMovie[]>(
    `/movies/${id}/similar${query(pageParams(page))}`,
  );
}

export function listMovieComments(id: number, page: MoviePage = {}) {
  return getJson<MovieComment[]>(
    `/movies/${id}/comments${query(pageParams(page))}`,
  );
}

export async function publishMovieComment(id: number, body: string) {
  await requireSession();
  return sendJson<MovieComment>(`/movies/${id}/comments`, "POST", { body });
}

/** Estrelas de 1 a 5. A API também aceita meia estrela. */
export async function rateMovie(id: number, score: number) {
  await requireSession();
  await sendJson<null>(`/me/ratings/${id}`, "PUT", { score });
}

export async function clearMovieRating(id: number) {
  await requireSession();
  await sendJson<null>(`/me/ratings/${id}`, "DELETE");
}

export async function setMovieFavorite(id: number, favorite: boolean) {
  await requireSession();
  await sendJson<null>(
    `/me/favorites/${id}`,
    favorite ? "PUT" : "DELETE",
  );
}

/** Manda o filme para o username. A pessoa recebe na caixa de sugestões. */
export async function sendMovieToUser(username: string, movieId: number) {
  await requireSession();
  return sendJson<unknown>(
    `/users/${encodeURIComponent(username)}/suggestions`,
    "POST",
    { movieId },
  );
}

function pageParams(page: MoviePage) {
  const params = new URLSearchParams();
  if (page.limit != null) params.set("limit", String(page.limit));
  if (page.offset != null) params.set("offset", String(page.offset));
  return params;
}

function query(params: URLSearchParams) {
  const value = params.toString();
  return value ? `?${value}` : "";
}

function getJson<T>(path: string) {
  return request<T>(path);
}

async function sendJson<T>(path: string, method: string, body?: unknown) {
  return request<T>(path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function requireSession() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    throw new MovieServiceError("Entre na sua conta para fazer isso.");
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, { ...init, headers });
  } catch {
    throw new MovieServiceError(`Não alcancei a API em ${apiBaseUrl()}.`);
  }

  if (!response.ok) throw new MovieServiceError(await failureMessage(response));
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function failureMessage(response: Response) {
  const body = (await response.json().catch(() => null)) as {
    message?: unknown;
  } | null;
  const detail = messageText(body?.message);
  if (response.status === 404) return detail || "Filme não encontrado";
  return detail
    ? `A API respondeu ${response.status}: ${detail}`
    : `A API respondeu ${response.status}.`;
}

function messageText(message: unknown) {
  if (typeof message === "string") return message;
  if (Array.isArray(message)) {
    return message.filter((item) => typeof item === "string").join(" ");
  }
  return "";
}
