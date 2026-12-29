import { useUnstableNativeVariable } from "nativewind";
import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/** Abaixo disso (2:30) o timer fica amarelo. */
const WARNING_SECONDS = 150;
/** No último minuto o timer fica vermelho. */
const DANGER_SECONDS = 60;
const COLOR_CHANGE_MS = 220;

type Tone = "normal" | "warning" | "danger";

type CodeCountdownProps = {
  /** Quando o código vence (ms). `null` enquanto o código ainda está sendo enviado. */
  expiresAt: number | null;
  /** Segundos que faltam, já calculados pelo relógio da tela. */
  remaining: number;
  totalSeconds: number;
};

function toneFor(remaining: number): Tone {
  if (remaining <= DANGER_SECONDS) return "danger";
  if (remaining <= WARNING_SECONDS) return "warning";
  return "normal";
}

/** Cor que o Reanimated consegue interpolar. String vazia vira "NaN" e fecha o app. */
function canAnimateColor(color: string) {
  return (
    color.startsWith("#") || color.startsWith("rgb") || color.startsWith("hsl")
  );
}

export function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function CodeCountdown({
  expiresAt,
  remaining,
  totalSeconds,
}: CodeCountdownProps) {
  const normalBar = String(useUnstableNativeVariable("--color-tertiary") ?? "");
  const normalLabel = String(
    useUnstableNativeVariable("--color-on-surface-variant") ?? "",
  );
  const warningBar = String(useUnstableNativeVariable("--color-imdb-badge") ?? "");
  const warningLabel = String(useUnstableNativeVariable("--color-secondary") ?? "");
  const dangerBar = String(
    useUnstableNativeVariable("--color-primary-container") ?? "",
  );
  const dangerLabel = String(useUnstableNativeVariable("--color-error") ?? "");
  const colors: Record<Tone, { bar: string; label: string }> = {
    normal: { bar: normalBar, label: normalLabel },
    warning: { bar: warningBar, label: warningLabel },
    danger: { bar: dangerBar, label: dangerLabel },
  };

  const progress = useSharedValue(1);
  const barColor = useSharedValue(normalBar);

  useEffect(() => {
    if (expiresAt === null) {
      progress.value = 1;
      return;
    }
    const left = Math.max(0, expiresAt - Date.now());
    progress.value = Math.min(1, left / (totalSeconds * 1000));
    progress.value = withTiming(0, { duration: left, easing: Easing.linear });
    return () => cancelAnimation(progress);
  }, [expiresAt, progress, totalSeconds]);

  const expired = expiresAt !== null && remaining === 0;
  const tone = expired ? "danger" : toneFor(remaining);
  const { bar, label } = colors[tone];

  useEffect(() => {
    if (!canAnimateColor(bar)) return;
    barColor.value = withTiming(bar, { duration: COLOR_CHANGE_MS });
  }, [bar, barColor]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
    backgroundColor: barColor.value,
  }));

  const message =
    expiresAt === null
      ? "Enviando código..."
      : expired
        ? "O código expirou. Peça um novo abaixo."
        : `O código expira em ${formatClock(remaining)}`;

  return (
    <View className="w-full gap-gutter-sm">
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Tempo para usar o código"
        accessibilityValue={{ min: 0, max: totalSeconds, now: remaining }}
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high"
      >
        <Animated.View className="h-full rounded-full" style={barStyle} />
      </View>
      <Text
        accessibilityLiveRegion="polite"
        className="text-center text-label-md"
        style={{ color: label }}
      >
        {message}
      </Text>
    </View>
  );
}
