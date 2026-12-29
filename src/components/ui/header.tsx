import { useRouter } from "expo-router";
import { Bell, Clapperboard, LogOut } from "lucide-react-native";
import { useUnstableNativeVariable } from "nativewind";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "@/lib/supabase";

export default function Header() {
  const router = useRouter();
  const color = String(useUnstableNativeVariable("--color-on-surface") ?? "#e4e1e5");
  const signOut = async () => {
    await supabase.auth.signOut();
    router.replace("/(auth)/login");
  };

  return (
    <SafeAreaView edges={["top"]} className="bg-background">
      <View className="flex-row items-center justify-between border-b border-outline-variant px-page-margin pb-[13px] pt-gutter-md">
        <View className="min-w-0 flex-1 flex-row items-center gap-gutter-sm">
          <View className="size-8 items-center justify-center rounded bg-primary-container">
            <Clapperboard color="#fffaf9" size={18} />
          </View>
          <Text
            numberOfLines={1}
            className="text-on-background"
            style={{
              fontFamily: "PlayfairDisplay_700Bold",
              fontSize: 18,
              lineHeight: 24,
            }}
          >
            CineXP
          </Text>
        </View>
        <View className="flex-row items-center gap-gutter-sm">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notificações"
            className="size-10 items-center justify-center rounded-full border border-outline-variant bg-surface-container-low active:opacity-70"
          >
            <Bell color={color} size={20} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sair"
            className="flex-row items-center gap-gutter-xs rounded-full bg-surface-container px-gutter-lg py-gutter-sm active:opacity-70"
            onPress={() => signOut()}
          >
            <LogOut color={color} size={16} />
            <Text className="text-label-md text-on-surface">Sair</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
