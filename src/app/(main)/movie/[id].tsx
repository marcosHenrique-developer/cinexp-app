import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { MovieDetailScreen } from "@/features/movies/components/movie-detail-screen";

export default function MovieRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const movieId = Number(id);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-page-margin">
        <Text className="text-center text-body-md text-on-surface">Filme inválido.</Text>
      </View>
    );
  }
  return <MovieDetailScreen key={movieId} movieId={movieId} />;
}
