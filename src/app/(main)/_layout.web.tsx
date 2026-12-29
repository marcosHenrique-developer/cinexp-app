import { Stack } from "expo-router";
import { View } from "react-native";

import AppTabs from "@/components/app-tabs";
import Header from "@/components/ui/header";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function MainLayout() {
  return (
    <View className="flex-1 bg-background">
      <Header />
      <View className="flex-1">
        <Stack screenOptions={{ headerShown: false }} />
      </View>
      <AppTabs />
    </View>
  );
}
