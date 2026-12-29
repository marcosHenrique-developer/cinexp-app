import {
  DMSans_400Regular,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";
import { JetBrainsMono_600SemiBold } from "@expo-google-fonts/jetbrains-mono";
import {
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
} from "@expo-google-fonts/playfair-display";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { useColorScheme } from "react-native";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { ToastHost } from "@/components/toast";
import { isAuthHeld, subscribeAuthHold } from "@/features/auth/auth-hold";
import { provisionLocalProfile } from "@/features/auth/auth-service";
import { supabase } from "@/lib/supabase";
import "../global.css";

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: "(auth)",
};

const CinexLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#F6F3F0",
    card: "#F6F3F0",
    text: "#1A1718",
    border: "#7D767A",
    primary: "#E11D48",
  },
};

const CinexDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#131316",
    card: "#131316",
    text: "#E4E1E5",
    border: "#2E2E33",
    primary: "#E11D48",
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const segments = useSegments();
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    DMSans_400Regular,
    DMSans_600SemiBold,
    DMSans_700Bold,
    JetBrainsMono_600SemiBold,
  });
  const [sessionReady, setSessionReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [authHeld, setAuthHeld] = useState(isAuthHeld);
  const [profileReady, setProfileReady] = useState(false);
  const [profileFailed, setProfileFailed] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSignedIn(Boolean(data.session));
      setSessionReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
      setSessionReady(true);
      if (!session) {
        setProfileReady(false);
        setProfileFailed(false);
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => subscribeAuthHold(() => setAuthHeld(isAuthHeld())), []);

  useEffect(() => {
    if (!signedIn || authHeld) return;
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active || !data.session) return;
      try {
        await provisionLocalProfile(data.session);
        if (!active) return;
        setProfileFailed(false);
        setProfileReady(true);
      } catch {
        if (!active) return;
        setProfileReady(false);
        setProfileFailed(true);
      }
    });
    return () => {
      active = false;
    };
  }, [authHeld, signedIn]);

  useEffect(() => {
    if (!sessionReady || (!fontsLoaded && !fontError)) return;
    const group = segments[0];
    if (signedIn && profileReady && group === "(auth)" && !authHeld) router.replace("/(main)");
    if (signedIn && profileFailed && group === "(main)") router.replace("/login");
    if (!signedIn && group === "(main)") router.replace("/login");
  }, [authHeld, fontError, fontsLoaded, profileFailed, profileReady, segments, sessionReady, signedIn]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={colorScheme === "dark" ? CinexDarkTheme : CinexLightTheme}>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }} />
      <ToastHost />
    </ThemeProvider>
  );
}
