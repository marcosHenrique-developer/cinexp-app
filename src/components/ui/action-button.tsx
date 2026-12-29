import type { LucideIcon } from "lucide-react-native";
import { useUnstableNativeVariable } from "nativewind";
import { Pressable, Text } from "react-native";

import { Spinner } from "@/components/ui/app-symbol";

type ActionButtonProps = {
  label: string;
  pendingLabel: string;
  pending: boolean;
  icon: LucideIcon;
  onPress: () => void;
};

export function ActionButton({ label, pendingLabel, pending, icon: Icon, onPress }: ActionButtonProps) {
  const color = String(useUnstableNativeVariable("--color-on-primary-container") ?? "#fffaf9");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: pending, busy: pending }}
      disabled={pending}
      className="mt-gutter-xs w-full flex-row items-center justify-center gap-gutter-sm rounded bg-primary-container px-gutter-xl py-gutter-md active:opacity-70 disabled:opacity-50"
      onPress={onPress}
    >
      {pending ? <Spinner color={color} /> : <Icon color={color} size={18} />}
      <Text className="text-center text-label-lg text-on-primary-container">
        {pending ? pendingLabel : label}
      </Text>
    </Pressable>
  );
}
