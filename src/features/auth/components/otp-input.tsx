import { useUnstableNativeVariable } from "nativewind";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  length: number;
  invalid?: boolean;
  disabled?: boolean;
};

/**
 * Um único TextInput invisível por cima das caixas: assim colar o código,
 * o preenchimento automático do teclado (iOS/Android) e o backspace funcionam
 * sem ter que pular o foco entre 6 inputs.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  length,
  invalid = false,
  disabled = false,
}: OtpInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const errorColor = String(useUnstableNativeVariable("--color-error") ?? "");
  const activeIndex = Math.min(value.length, length - 1);

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, length);
    onChange(digits);
    if (digits.length === length) onComplete?.(digits);
  };

  return (
    <Pressable
      accessibilityLabel={`Código de ${length} dígitos`}
      onPress={() => inputRef.current?.focus()}
      disabled={disabled}
      className="relative w-full"
    >
      <View className="w-full flex-row justify-between gap-gutter-sm">
        {Array.from({ length }, (_, index) => {
          const digit = value[index] ?? "";
          const active = focused && index === activeIndex && !disabled;
          const border = invalid
            ? "border-error"
            : active
              ? "border-primary-container"
              : "border-outline-variant";

          return (
            <View
              key={index}
              className={`h-14 flex-1 items-center justify-center rounded border-2 ${border} bg-surface-container-lowest`}
              style={invalid ? { borderColor: errorColor } : undefined}
            >
              <Text className="text-headline-md text-on-surface">{digit}</Text>
            </View>
          );
        })}
      </View>

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        autoFocus
        maxLength={length}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        caretHidden
        selectionColor="transparent"
        className="absolute inset-0 text-transparent"
        style={{ opacity: 0.011 }}
      />
    </Pressable>
  );
}
