import { Image } from "expo-image";
import { Link } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useUnstableNativeVariable } from "nativewind";
import { Pressable, Text, View } from "react-native";

import { movieMeta, ratingOf, scoreLabel } from "@/features/movies/movie-format";
import type { PopularMovie } from "@/features/movies/movie-service";

export function CommunityCatalog({ movies }: { movies: PopularMovie[] }) {
  const iconColor = String(
    useUnstableNativeVariable("--color-on-surface-variant") ?? "#c8c6c9",
  );

  return (
    <View className="gap-gutter-md px-page-margin">
      <View className="flex-row items-center justify-between">
        <Text className="text-title-lg text-on-surface">Catálogo da comunidade</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ver catálogo da comunidade"
          className="active:opacity-70"
        >
          <Text className="text-mono-sm text-on-surface-variant">Ver todos</Text>
        </Pressable>
      </View>
      <View className="gap-gutter-md">
        {movies.map((movie) => (
          <CatalogRow key={movie.id} movie={movie} iconColor={iconColor} />
        ))}
      </View>
    </View>
  );
}

function CatalogRow({
  movie,
  iconColor,
}: {
  movie: PopularMovie;
  iconColor: string;
}) {
  const imdb = ratingOf(movie, "imdb");
  const tmdb = ratingOf(movie, "tmdb");

  return (
    <Link href={{ pathname: "/movie/[id]", params: { id: String(movie.id) } }} asChild>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${movie.title}`}
      className="flex-row items-center gap-gutter-md rounded border border-outline-variant bg-surface-container-low p-[13px] active:opacity-80"
    >
      <View className="h-24 w-16 overflow-hidden rounded-sm bg-surface-container-high">
        <Image
          source={{ uri: movie.posterUrl ?? undefined }}
          contentFit="cover"
          accessibilityLabel={movie.title}
          style={{ width: 64, height: 96 }}
        />
      </View>
      <View className="min-w-0 flex-1 gap-gutter-xs">
        <Text
          numberOfLines={2}
          className="text-on-surface"
          style={{
            fontFamily: "PlayfairDisplay_600SemiBold",
            fontSize: 16,
            lineHeight: 22,
          }}
        >
          {movie.title}
        </Text>
        <Text className="text-body-sm text-on-surface-variant">{movieMeta(movie)}</Text>
        <View className="flex-row items-center gap-gutter-sm pt-gutter-xs">
          {imdb ? (
            <View className="rounded-sm bg-imdb-badge px-[6px] py-[2px]">
              <Text className="text-mono-sm text-on-imdb-badge">
                {scoreLabel("IMDb", imdb.score)}
              </Text>
            </View>
          ) : null}
          {tmdb ? (
            <Text className="text-mono-sm text-secondary">
              {scoreLabel("TMDB", tmdb.score)}
            </Text>
          ) : null}
        </View>
      </View>
      <ChevronRight color={iconColor} size={20} />
    </Pressable>
    </Link>
  );
}
