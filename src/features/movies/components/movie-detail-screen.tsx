import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowLeft, Bookmark, Clapperboard, Star, User } from "lucide-react-native";
import { useUnstableNativeVariable } from "nativewind";
import { useEffect, useState, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { showToast } from "@/components/toast";
import {
  detailLine,
  genreLine,
  ratingOf,
  relativeTime,
  starLabel,
} from "@/features/movies/movie-format";
import {
  clearMovieRating,
  getMovie,
  getMovieCredits,
  listMovieComments,
  listSimilarMovies,
  MovieServiceError,
  publishMovieComment,
  rateMovie,
  sendMovieToUser,
  setMovieFavorite,
  type MovieComment,
  type MovieCredits,
  type MovieDetails,
  type ScoredMovie,
  type TmdbReview,
  type WatchOffer,
  type WatchProvider,
} from "@/features/movies/movie-service";

const USERNAME = /^[a-z0-9_]{3,20}$/;

export function MovieDetailScreen({ movieId }: { movieId: number }) {
  const router = useRouter();
  const background = String(
    useUnstableNativeVariable("--color-background") ?? "#131316",
  );
  const secondary = String(
    useUnstableNativeVariable("--color-secondary") ?? "#ffb95f",
  );
  const muted = String(
    useUnstableNativeVariable("--color-on-surface-variant") ?? "#c8c6c9",
  );
  const onSurface = String(
    useUnstableNativeVariable("--color-on-surface") ?? "#e4e1e5",
  );

  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [credits, setCredits] = useState<MovieCredits | null>(null);
  const [comments, setComments] = useState<MovieComment[]>([]);
  const [similar, setSimilar] = useState<ScoredMovie[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [draft, setDraft] = useState("");
  const [username, setUsername] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getMovie(movieId),
      listMovieComments(movieId, { limit: 20 }).catch(() => [] as MovieComment[]),
      listSimilarMovies(movieId, { limit: 12 }).catch(() => [] as ScoredMovie[]),
      getMovieCredits(movieId).catch(() => null),
    ])
      .then(([details, notes, neighbors, cast]) => {
        if (!active) return;
        setMovie(details);
        setScore(details.me?.score ?? null);
        setFavorite(Boolean(details.me?.favorite));
        setComments(notes);
        setSimilar(neighbors);
        setCredits(cast);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof MovieServiceError ? err.message : "Não carreguei o filme.");
      });
    return () => {
      active = false;
    };
  }, [movieId]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(main)");
  };

  const onFavorite = async () => {
    const next = !favorite;
    setFavorite(next);
    try {
      await setMovieFavorite(movieId, next);
    } catch (err) {
      setFavorite(!next);
      showToast(messageOf(err));
    }
  };

  const onRate = async (next: number) => {
    const previous = score;
    const clearing = previous === next;
    setScore(clearing ? null : next);
    try {
      if (clearing) await clearMovieRating(movieId);
      else await rateMovie(movieId, next);
      const fresh = await getMovie(movieId);
      setMovie(fresh);
      setScore(fresh.me?.score ?? null);
    } catch (err) {
      setScore(previous);
      showToast(messageOf(err));
    }
  };

  const onPublish = async () => {
    const body = draft.trim();
    if (!body || publishing) return;
    setPublishing(true);
    try {
      const created = await publishMovieComment(movieId, body);
      setComments((current) => [created, ...current]);
      setDraft("");
      showToast("Crítica publicada no CineXP.");
    } catch (err) {
      showToast(messageOf(err));
    } finally {
      setPublishing(false);
    }
  };

  const onSend = async () => {
    const handle = username.trim().toLowerCase();
    if (!USERNAME.test(handle)) {
      showToast("Use o username: 3 a 20 letras, números ou _.");
      return;
    }
    setSending(true);
    try {
      await sendMovieToUser(handle, movieId);
      setUsername("");
      showToast(`Filme enviado para @${handle}.`);
    } catch (err) {
      showToast(messageOf(err));
    } finally {
      setSending(false);
    }
  };

  if (error) {
    return (
      <View className="flex-1 items-center justify-center gap-gutter-md bg-background px-page-margin">
        <Text className="text-center text-body-md text-on-surface">{error}</Text>
        <Pressable accessibilityRole="button" onPress={goBack} className="active:opacity-70">
          <Text className="text-label-lg text-secondary">Voltar</Text>
        </Pressable>
      </View>
    );
  }

  if (!movie) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="text-body-md text-on-surface-variant">Carregando o filme...</Text>
      </View>
    );
  }

  const director = directorOf(credits);
  const external = ratingOf(movie, "imdb") ?? ratingOf(movie, "tmdb");
  const externalName = external?.source === "tmdb" ? "TMDB" : "IMDb";
  const cover = movie.backdropUrl ?? movie.posterUrl;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="pb-gutter-xl"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View className="h-[208px] w-full bg-surface-container">
        {cover ? (
          <Image
            source={{ uri: cover }}
            contentFit="cover"
            accessibilityLabel={`Cena de ${movie.title}`}
            style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
          />
        ) : null}
        <LinearGradient
          colors={coverFade(background)}
          locations={[0, 0.5, 1]}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <View className="absolute inset-x-0 top-0 flex-row items-center justify-between px-page-margin pt-gutter-lg">
          <RoundIconButton label="Voltar" onPress={goBack}>
            <ArrowLeft color={onSurface} size={20} />
          </RoundIconButton>
          <RoundIconButton
            label={favorite ? "Remover dos favoritos" : "Favoritar filme"}
            onPress={() => void onFavorite()}
          >
            <Bookmark
              color={favorite ? secondary : onSurface}
              fill={favorite ? secondary : "transparent"}
              size={20}
            />
          </RoundIconButton>
        </View>
      </View>

      <View className="gap-gutter-xl px-page-margin" style={{ marginTop: -40 }}>
        <View className="flex-row items-end gap-gutter-lg">
          <View className="h-36 w-24 overflow-hidden rounded-sm border border-outline-variant bg-surface-container">
            {movie.posterUrl ? (
              <Image
                source={{ uri: movie.posterUrl }}
                contentFit="cover"
                accessibilityLabel={`Pôster de ${movie.title}`}
                style={{ width: 96, height: 144 }}
              />
            ) : null}
          </View>
          <View className="min-w-0 flex-1 gap-gutter-xs pb-gutter-xs">
            <Text className="text-headline-lg-mobile text-on-surface">{movie.title}</Text>
            <Text className="text-body-sm text-on-surface-variant">
              {detailLine(movie, director)}
            </Text>
            {genreLine(movie) ? (
              <Text className="text-mono-sm text-secondary">{genreLine(movie)}</Text>
            ) : null}
          </View>
        </View>

        <View className="flex-row gap-gutter-md">
          <View className="min-w-0 flex-1 flex-row items-center justify-between rounded border border-outline-variant bg-surface-container-low p-[13px]">
            <View className="min-w-0 gap-gutter-xs">
              <Text className="text-label-md text-on-surface-variant">Nota {externalName}</Text>
              <Text
                className="text-on-surface"
                style={{ fontFamily: "JetBrainsMono_600SemiBold", fontSize: 18, lineHeight: 24 }}
              >
                {external ? `${external.score.toFixed(1)} / 10` : "—"}
              </Text>
            </View>
            <View className="rounded-sm bg-imdb-badge px-[6px] py-[2px]">
              <Text className="text-mono-sm text-on-imdb-badge">{externalName}</Text>
            </View>
          </View>
          <View className="min-w-0 flex-1 flex-row items-center justify-between rounded border border-outline-variant bg-surface-container-low p-[13px]">
            <View className="min-w-0 gap-gutter-xs">
              <Text className="text-label-md text-on-surface-variant">Média CineXP</Text>
              <Text
                className="text-secondary"
                style={{ fontFamily: "JetBrainsMono_600SemiBold", fontSize: 18, lineHeight: 24 }}
              >
                {movie.community.averageScore == null
                  ? "—"
                  : starLabel(movie.community.averageScore)}
              </Text>
            </View>
            <Clapperboard color={secondary} size={22} />
          </View>
        </View>

        {movie.overview ? (
          <Text className="text-body-md text-on-surface">{movie.overview}</Text>
        ) : null}

        <WatchRow watch={movie.watch} />

        <View className="gap-gutter-md rounded border border-outline-variant bg-surface-container-low p-[17px]">
          <View className="flex-row items-center justify-between">
            <Text className="text-title-md text-on-surface">Registrar no seu diário</Text>
            {score != null ? (
              <Text className="text-mono-md text-secondary">{starLabel(score)}</Text>
            ) : null}
          </View>
          <View
            accessibilityRole="adjustable"
            accessibilityLabel="Avaliar de 1 a 5 estrelas"
            className="flex-row items-center gap-gutter-sm"
          >
            {[1, 2, 3, 4, 5].map((value) => {
              const active = score != null && value <= score;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityLabel={`${value} ${value === 1 ? "estrela" : "estrelas"}`}
                  accessibilityState={{ selected: score === value }}
                  className="p-gutter-xs active:opacity-70"
                  onPress={() => void onRate(value)}
                >
                  <Star
                    color={active ? secondary : muted}
                    fill={active ? secondary : "transparent"}
                    size={28}
                  />
                </Pressable>
              );
            })}
          </View>
          <TextInput
            multiline
            maxLength={500}
            value={draft}
            onChangeText={setDraft}
            placeholder="Escreva sua crítica para os seguidores..."
            placeholderTextColor={muted}
            textAlignVertical="top"
            className="min-h-[88px] rounded border border-outline-variant bg-surface-container-lowest px-[13px] py-[9px] text-body-md text-on-surface"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: publishing || draft.trim().length === 0, busy: publishing }}
            disabled={publishing || draft.trim().length === 0}
            className="items-center justify-center rounded bg-primary-container px-gutter-xl py-gutter-md active:opacity-70 disabled:opacity-50"
            onPress={() => void onPublish()}
          >
            <Text className="text-center text-label-lg text-on-primary-container">
              {publishing ? "Publicando..." : "Publicar no CineXP"}
            </Text>
          </Pressable>
        </View>

        <View className="gap-gutter-md">
          <View className="flex-row items-center justify-between">
            <Text className="text-title-lg text-on-surface">Críticas</Text>
            <Text className="text-mono-sm text-on-surface-variant">
              {comments.length === 1 ? "1 crítica" : `${comments.length} críticas`}
            </Text>
          </View>
          {comments.length === 0 ? (
            <Text className="text-body-md text-on-surface-variant">
              Nenhuma crítica no CineXP ainda.
            </Text>
          ) : (
            comments.map((comment) => <CommentCard key={comment.id} comment={comment} />)
          )}
        </View>

        {movie.tmdbReviews.length ? (
          <View className="gap-gutter-md">
            <Text className="text-title-lg text-on-surface">Resenhas do TMDB</Text>
            {movie.tmdbReviews.map((review) => (
              <TmdbReviewCard key={`${review.author}-${review.createdAt}`} review={review} />
            ))}
          </View>
        ) : null}

        {similar.length ? (
          <View className="gap-gutter-md">
            <Text className="text-title-lg text-on-surface">Parecidos</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-gutter-md"
            >
              {similar.map((item) => (
                <Pressable
                  key={item.movie.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Abrir ${item.movie.title}`}
                  className="w-24 gap-gutter-xs active:opacity-70"
                  onPress={() =>
                    router.push({
                      pathname: "/movie/[id]",
                      params: { id: String(item.movie.id) },
                    })
                  }
                >
                  <View className="h-36 w-24 overflow-hidden rounded-sm bg-surface-container">
                    {item.movie.posterUrl ? (
                      <Image
                        source={{ uri: item.movie.posterUrl }}
                        contentFit="cover"
                        style={{ width: 96, height: 144 }}
                      />
                    ) : null}
                  </View>
                  <Text numberOfLines={2} className="text-label-md text-on-surface">
                    {item.movie.title}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View className="gap-gutter-md rounded border border-outline-variant bg-surface-container-low p-[17px]">
          <Text className="text-title-md text-on-surface">Enviar para alguém</Text>
          <Text className="text-body-sm text-on-surface-variant">
            O filme chega na caixa de sugestões dessa pessoa.
          </Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={setUsername}
            placeholder="username"
            placeholderTextColor={muted}
            className="rounded border border-outline-variant bg-surface-container-lowest px-[13px] py-[13px] text-body-md text-on-surface"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: sending, busy: sending }}
            disabled={sending}
            className="items-center justify-center rounded bg-primary-container px-gutter-xl py-gutter-md active:opacity-70 disabled:opacity-50"
            onPress={() => void onSend()}
          >
            <Text className="text-center text-label-lg text-on-primary-container">
              {sending ? "Enviando..." : "Enviar"}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function RoundIconButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      className="size-10 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest active:opacity-70"
      onPress={onPress}
    >
      {children}
    </Pressable>
  );
}

function CommentCard({ comment }: { comment: MovieComment }) {
  const name = comment.user.displayName || comment.user.username || "CineXP";
  const handle = [
    comment.user.username ? `@${comment.user.username}` : null,
    relativeTime(comment.createdAt),
  ]
    .filter(Boolean)
    .join(" · ");
  const initial = name.slice(0, 1).toUpperCase();

  return (
    <View className="gap-gutter-sm rounded border border-outline-variant bg-surface-container-low p-[17px]">
      <View className="flex-row items-center gap-gutter-md">
        {comment.user.avatarUrl ? (
          <Image
            source={{ uri: comment.user.avatarUrl }}
            accessibilityLabel={name}
            style={{ width: 36, height: 36, borderRadius: 18 }}
          />
        ) : (
          <View className="size-9 items-center justify-center rounded-full bg-surface-container-high">
            <Text className="text-label-md text-on-surface">{initial}</Text>
          </View>
        )}
        <View className="min-w-0 flex-1">
          <Text className="text-title-md text-on-surface" numberOfLines={1}>
            {name}
          </Text>
          {handle ? (
            <Text className="text-body-sm text-on-surface-variant" numberOfLines={1}>
              {handle}
            </Text>
          ) : null}
        </View>
      </View>
      <Text className="text-body-md text-on-surface">{comment.body}</Text>
    </View>
  );
}

function TmdbReviewCard({ review }: { review: TmdbReview }) {
  const nick = review.username ? `@${review.username}` : null;

  return (
    <View className="gap-gutter-sm rounded border border-outline-variant bg-surface-container-low p-[17px]">
      <View className="flex-row items-center justify-between gap-gutter-md">
        <View className="min-w-0 flex-1 flex-row items-center gap-gutter-md">
          <PersonAvatar uri={review.avatarUrl} label={review.author} />
          <View className="min-w-0 flex-1">
            <Text className="text-title-md text-on-surface" numberOfLines={1}>
              {review.author}
            </Text>
            {nick ? (
              <Text className="text-body-sm text-on-surface-variant" numberOfLines={1}>
                {nick}
              </Text>
            ) : null}
          </View>
        </View>
        <Text className="text-mono-md text-secondary">{review.rating.toFixed(1)} / 10</Text>
      </View>
      <Text className="text-body-md text-on-surface">{review.content}</Text>
    </View>
  );
}

function PersonAvatar({ uri, label }: { uri: string | null; label: string }) {
  const [failed, setFailed] = useState(false);
  const muted = String(
    useUnstableNativeVariable("--color-on-surface-variant") ?? "#c8c6c9",
  );
  if (!uri || failed) {
    return (
      <View className="size-9 items-center justify-center rounded-full bg-surface-container-high">
        <User color={muted} size={18} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      accessibilityLabel={label}
      onError={() => setFailed(true)}
      style={{ width: 36, height: 36, borderRadius: 18 }}
    />
  );
}

function WatchRow({ watch }: { watch: WatchOffer | null }) {
  if (!watch) return null;
  const groups = [
    watch.stream.length ? { label: "Assinatura", providers: watch.stream } : null,
    watch.rent.length ? { label: "Alugar", providers: watch.rent } : null,
    watch.buy.length ? { label: "Comprar", providers: watch.buy } : null,
  ].filter((group) => group != null);
  if (!groups.length) return null;

  return (
    <View className="gap-gutter-md">
      <Text className="text-title-md text-on-surface">Onde assistir</Text>
      {groups.map((group) => (
        <View key={group.label} className="gap-gutter-sm">
          <Text className="text-label-md text-on-surface-variant">{group.label}</Text>
          <View className="flex-row flex-wrap gap-gutter-sm">
            {group.providers.map((provider) => (
              <ProviderChip key={`${group.label}-${provider.id}`} provider={provider} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

function ProviderChip({ provider }: { provider: WatchProvider }) {
  const [failed, setFailed] = useState(false);
  const showLogo = Boolean(provider.logoUrl) && !failed;

  return (
    <View className="flex-row items-center gap-gutter-sm rounded border border-outline-variant bg-surface-container-lowest py-gutter-xs pl-gutter-xs pr-gutter-md">
      {showLogo ? (
        <Image
          source={{ uri: provider.logoUrl ?? undefined }}
          accessibilityLabel={provider.name}
          contentFit="cover"
          onError={() => setFailed(true)}
          style={{ width: 32, height: 32, borderRadius: 6 }}
        />
      ) : null}
      <Text className="text-label-md text-on-surface">{provider.name}</Text>
    </View>
  );
}

function directorOf(credits: MovieCredits | null) {
  const names = [
    ...new Set(
      credits?.crew.filter((person) => person.job === "Director").map((person) => person.name) ?? [],
    ),
  ];
  if (!names.length) return null;
  return names.slice(0, 2).join(", ");
}

function coverFade(background: string): [string, string, string] {
  if (background.startsWith("#") && background.length === 7) {
    return [`${background}80`, `${background}4d`, background];
  }
  return ["transparent", "transparent", background];
}

function messageOf(err: unknown) {
  return err instanceof MovieServiceError ? err.message : "Não consegui concluir agora.";
}
