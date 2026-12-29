import { Image } from "expo-image";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type AuthScaffoldProps = {
  children: ReactNode;
  footer: ReactNode;
};

export function AuthScaffold({ children, footer }: AuthScaffoldProps) {
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "android" ? "padding" : undefined}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="interactive"
      >
        <View className="flex-1">
          <View
            className="relative w-full overflow-hidden"
            style={{ height: 224 }}
          >
            <Image
              source={require("@/assets/images/imagem-login.png")}
              style={{ width: "100%", height: 224 }}
              contentFit="cover"
            />
            <View
              pointerEvents="none"
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(to bottom, rgba(19,19,22,0.3) 0%, rgba(19,19,22,0.6) 50%, #131316 100%)",
              }}
            />
            <SafeAreaView
              edges={["top"]}
              className="absolute inset-x-0 top-0 px-page-margin"
            >
              <View className="flex-row pt-gutter-sm">
                <View className="flex-row items-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container-lowest/90 px-[13px] py-[5px]">
                  <Image
                    source={require("@/assets/images/fill-icon.png")}
                    style={{ width: 18, height: 18 }}
                    contentFit="contain"
                  />
                  <Text
                    className="text-on-surface"
                    style={{
                      fontFamily: "PlayfairDisplay_600SemiBold",
                      fontSize: 16,
                      lineHeight: 22,
                    }}
                  >
                    CineXP
                  </Text>
                </View>
              </View>
            </SafeAreaView>
          </View>

          <View
            className="gap-gutter-xl px-page-margin"
            style={{ paddingTop: 52 }}
          >
            {children}
          </View>

          <View className="mt-auto items-center px-page-margin pb-page-margin pt-gutter-lg">
            {footer}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
