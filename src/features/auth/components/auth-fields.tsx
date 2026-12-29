import { Image, type ImageSource } from "expo-image";
import { Eye, EyeOff } from "lucide-react-native";
import { useUnstableNativeVariable } from "nativewind";
import { useState, type ComponentProps, type ReactNode } from "react";
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  Pressable,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

type InputRef = ComponentProps<typeof TextInput>["ref"];

type FieldChrome = {
  label: string;
  hint?: ReactNode;
  error?: string;
  inputRef?: InputRef;
};

type AuthFieldProps = TextInputProps & FieldChrome;

function fieldClassName(invalid: boolean, padding: "both" | "end") {
  const horizontal = padding === "end" ? "pl-[13px] pr-12" : "px-[13px]";
  const border = invalid ? "border-error" : "border-outline-variant";

  return `w-full rounded border ${border} bg-surface-container-lowest py-[13px] ${horizontal} text-body-md text-on-surface placeholder:text-on-surface-variant`;
}

function FieldLabel({ label, hint }: { label: string; hint?: ReactNode }) {
  return (
    <View className="w-full flex-row items-center justify-between">
      <Text className="text-label-md text-on-surface">{label}</Text>
      {hint}
    </View>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <Text accessibilityLiveRegion="polite" className="text-label-md text-error">
      {message}
    </Text>
  );
}

export function FormNotice({
  message,
  tone = "error",
}: {
  message?: string | null;
  tone?: "error" | "notice";
}) {
  const color = String(useUnstableNativeVariable("--color-error") ?? "");
  if (!message) return null;

  if (tone === "notice") {
    return (
      <Text
        accessibilityLiveRegion="polite"
        className="text-label-md text-on-surface-variant"
      >
        {message}
      </Text>
    );
  }

  return (
    <Text
      accessibilityLiveRegion="polite"
      className="text-label-md"
      style={{ color }}
    >
      {message}
    </Text>
  );
}

export function AuthField({
  label,
  hint,
  error,
  inputRef,
  ...inputProps
}: AuthFieldProps) {
  const errorColor = String(useUnstableNativeVariable("--color-error") ?? "");

  return (
    <View className="w-full gap-gutter-xs">
      <FieldLabel label={label} hint={hint} />
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        className={fieldClassName(Boolean(error), "both")}
        autoCapitalize="none"
        autoCorrect={false}
        {...inputProps}
        style={error ? { borderColor: errorColor } : undefined}
      />
      <FieldError message={error} />
    </View>
  );
}

export function PasswordField({
  label,
  hint,
  error,
  inputRef,
  ...inputProps
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const errorColor = String(useUnstableNativeVariable("--color-error") ?? "");
  const iconColor = String(useUnstableNativeVariable("--color-on-surface-variant") ?? "#3f3a3d");

  return (
    <View className="w-full gap-gutter-xs">
      <FieldLabel label={label} hint={hint} />
      <View className="relative w-full justify-center">
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          className={fieldClassName(Boolean(error), "end")}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          {...inputProps}
          style={error ? { borderColor: errorColor } : undefined}
        />
        <Pressable
          accessibilityLabel={visible ? "Ocultar senha" : "Mostrar senha"}
          className="absolute right-[11px] top-[10px] h-5 w-5 items-center justify-center"
          onPress={() => setVisible((current) => !current)}
        >
          {visible ? (
            <Eye color={iconColor} size={20} />
          ) : (
            <EyeOff color={iconColor} size={20} />
          )}
        </Pressable>
      </View>
      <FieldError message={error} />
    </View>
  );
}

type FormFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  hint?: ReactNode;
  secure?: boolean;
} & Pick<
  TextInputProps,
  | "placeholder"
  | "keyboardType"
  | "autoCapitalize"
  | "autoComplete"
  | "textContentType"
  | "returnKeyType"
  | "onSubmitEditing"
  | "blurOnSubmit"
  | "autoCorrect"
>;

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  secure,
  ...inputProps
}: FormFieldProps<T>) {
  const Field = secure ? PasswordField : AuthField;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value, ref }, fieldState }) => (
        <Field
          label={label}
          hint={hint}
          error={fieldState.error?.message}
          inputRef={ref as InputRef}
          value={typeof value === "string" ? value : ""}
          onChangeText={onChange}
          onBlur={onBlur}
          {...inputProps}
        />
      )}
    />
  );
}

export function SocialButtons() {
  return (
    <View className="w-full flex-row gap-gutter-md">
      <SocialButton
        label="Google"
        icon={require("@/assets/images/auth/google.svg")}
      />
      <SocialButton
        label="Apple"
        icon={require("@/assets/images/auth/apple.svg")}
      />
    </View>
  );
}

function SocialButton({ label, icon }: { label: string; icon: ImageSource }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      className="flex-1 flex-row items-center justify-center gap-gutter-sm rounded border border-outline-variant bg-surface-container py-[13px] active:opacity-70"
    >
      <Image
        source={icon}
        style={{ width: 18, height: 18 }}
        contentFit="contain"
      />
      <Text className="text-label-lg text-on-surface">{label}</Text>
    </Pressable>
  );
}
