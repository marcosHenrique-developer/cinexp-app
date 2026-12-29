import { Search } from "lucide-react-native";
import { useUnstableNativeVariable } from "nativewind";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { CommunityCatalog } from "@/features/movies/components/community-catalog";
import { PopularCarousel } from "@/features/movies/components/popular-carousel";
import {
  listPopularMovies,
  type PopularMovie,
} from "@/features/movies/movie-service";

const FILTERS = ["Em Cartaz", "Drama", "Ficção", "Romance"] as const;
const POPULAR_COUNT = 20;
const CATALOG_COUNT = 10;

export default function HomeScreen() {
  const [popular, setPopular] = useState<PopularMovie[]>([]);
  const [catalog, setCatalog] = useState<PopularMovie[]>([]);
  const iconColor = String(
    useUnstableNativeVariable("--color-on-surface-variant") ?? "#c8c6c9",
  );

  useEffect(() => {
    listPopularMovies({ limit: POPULAR_COUNT + CATALOG_COUNT, offset: 0 }).then(
      (movies) => {
        setPopular(movies.slice(0, POPULAR_COUNT));
        setCatalog(movies.slice(POPULAR_COUNT, POPULAR_COUNT + CATALOG_COUNT));
      },
    );
  }, []);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-gutter-xl pb-gutter-xl pt-gutter-lg"
      directionalLockEnabled
      showsVerticalScrollIndicator={false}
    >
      <View className="gap-gutter-md px-page-margin">
        <View className="h-[46px] flex-row items-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container-low px-[14px]">
          <Search color={iconColor} size={20} />
          <Text className="text-body-md text-on-surface-variant">
            Buscar por título, cineasta ou ano...
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-gutter-sm pb-gutter-xs"
        >
          {FILTERS.map((filter, index) => (
            <FilterChip key={filter} label={filter} selected={index === 0} />
          ))}
        </ScrollView>
      </View>
      {popular.length ? <PopularCarousel movies={popular} /> : null}
      {catalog.length ? <CommunityCatalog movies={catalog} /> : null}
    </ScrollView>
  );
}

function FilterChip({ label, selected }: { label: string; selected: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={
        selected
          ? "rounded-full bg-primary-container px-gutter-lg py-gutter-sm"
          : "rounded-full border border-outline-variant bg-surface-container-low px-[17px] py-[9px]"
      }
    >
      <Text
        className={
          selected
            ? "text-label-md text-on-primary-container"
            : "text-label-md text-on-surface"
        }
      >
        {label}
      </Text>
    </Pressable>
  );
}
