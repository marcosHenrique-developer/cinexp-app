import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { useUnstableNativeVariable } from "nativewind";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";

import {
  movieMeta,
  ratingOf,
  scoreLabel,
} from "@/features/movies/movie-format";
import type { PopularMovie } from "@/features/movies/movie-service";

const GAP = 12;
const PEEK = 40;

export function PopularCarousel({ movies }: { movies: PopularMovie[] }) {
  const { width } = useWindowDimensions();
  const cardWidth = width - 16 - PEEK;
  const snap = cardWidth + GAP;
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  return (
    <View className="gap-gutter-md">
      <View className="flex-row items-end justify-between px-page-margin">
        <Text className="text-headline-lg-mobile text-on-background">
          Filmes populares
        </Text>
        <Text className="text-mono-sm text-secondary">Em alta</Text>
      </View>
      <Animated.FlatList
        data={movies}
        keyExtractor={(item) => String(item.id)}
        horizontal
        showsHorizontalScrollIndicator={true}
        decelerationRate="fast"
        snapToInterval={snap}
        snapToAlignment="start"
        disableIntervalMomentum
        scrollEventThrottle={16}
        onScroll={onScroll}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        renderItem={({ item, index }) => (
          <PopularCard
            movie={item}
            index={index}
            cardWidth={cardWidth}
            snap={snap}
            scrollX={scrollX}
            isLast={index === movies.length - 1}
          />
        )}
      />
    </View>
  );
}

function PopularCard({
  movie,
  index,
  cardWidth,
  snap,
  scrollX,
  isLast,
}: {
  movie: PopularMovie;
  index: number;
  cardWidth: number;
  snap: number;
  scrollX: SharedValue<number>;
  isLast: boolean;
}) {
  const surface = String(
    useUnstableNativeVariable("--color-surface-container-low") ?? "#1b1b1e",
  );
  const frame = useAnimatedStyle(() => {
    const position = index * snap;
    const scale = interpolate(
      scrollX.value,
      [position - snap, position, position + snap],
      [0.94, 1, 0.94],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      scrollX.value,
      [position - snap, position, position + snap],
      [0.62, 1, 0.62],
      Extrapolation.CLAMP,
    );
    return { transform: [{ scale }], opacity };
  });
  const imdb = ratingOf(movie, "imdb");
  const tmdb = ratingOf(movie, "tmdb");
  const image = movie.backdropUrl ?? movie.posterUrl;

  return (
    <Animated.View
      style={[{ width: cardWidth, marginRight: isLast ? 0 : GAP }, frame]}
    >
      <Link
        href={{ pathname: "/movie/[id]", params: { id: String(movie.id) } }}
        asChild
      >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir ${movie.title}`}
        className="overflow-hidden rounded border border-outline-variant bg-surface-container-low active:opacity-90"
      >
        <View
          className="w-full overflow-hidden bg-surface-container"
          style={{ aspectRatio: 16 / 9 }}
        >
          {image ? (
            <Image
              source={{ uri: image }}
              contentFit="cover"
              accessibilityLabel={movie.title}
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
              }}
            />
          ) : null}
          <LinearGradient
            colors={["transparent", surface] as [string, string]}
            locations={[0.45, 1]}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
            }}
          />
          <View className="absolute bottom-gutter-md left-gutter-md flex-row items-center gap-gutter-sm">
            {imdb ? (
              <View className="rounded-sm bg-imdb-badge px-[6px] py-[2px]">
                <Text className="text-mono-sm text-on-imdb-badge">
                  {scoreLabel("IMDb", imdb.score)}
                </Text>
              </View>
            ) : null}
            {tmdb ? (
              <View className="rounded-sm bg-surface-container-lowest px-[6px] py-[2px]">
                <Text className="text-mono-sm text-secondary">
                  {scoreLabel("TMDB", tmdb.score)}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <View className="gap-gutter-xs p-gutter-lg">
          <Text
            className="text-on-surface"
            style={{
              fontFamily: "PlayfairDisplay_700Bold",
              fontSize: 18,
              lineHeight: 24,
            }}
          >
            {movie.title}
          </Text>
          <Text className="text-body-sm text-on-surface-variant">
            {movieMeta(movie)}
          </Text>
          {movie.overview ? (
            <Text
              numberOfLines={2}
              className="pt-gutter-xs text-body-md text-on-surface"
            >
              {movie.overview}
            </Text>
          ) : null}
        </View>
      </Pressable>
      </Link>
    </Animated.View>
  );
}
