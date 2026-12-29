import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Toast = {
  id: number;
  message: string;
};

const listeners = new Set<(toast: Toast) => void>();
let nextId = 0;
const VISIBLE_MS = 3200;

export function showToast(message: string) {
  const toast = { id: ++nextId, message };
  listeners.forEach((listener) => listener(toast));
}

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => subscribeToast(setToast), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <View
      pointerEvents="none"
      className="absolute inset-x-0 z-[1100] items-center px-page-margin"
      style={{ top: insets.top + 12 }}
    >
      {toast ? (
        <Animated.View
          key={toast.id}
          entering={FadeInUp.duration(220)}
          exiting={FadeOutUp.duration(180)}
          accessibilityLiveRegion="polite"
          className="rounded border border-tertiary bg-surface-container-lowest px-gutter-lg py-gutter-md"
        >
          <Text className="text-center text-label-lg text-tertiary">{toast.message}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

function subscribeToast(listener: (toast: Toast) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
