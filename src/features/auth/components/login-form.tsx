import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Text, View } from "react-native";

import { showToast } from "@/components/toast";
import { ActionButton } from "@/components/ui/action-button";
import { setAuthHold } from "@/features/auth/auth-hold";
import {
  AuthFlowError,
  signInWithEmail,
  subscribeProfileGate,
} from "@/features/auth/auth-service";
import {
  FormField,
  FormNotice,
  SocialButtons,
} from "@/features/auth/components/auth-fields";
import { loginSchema, type LoginValues } from "@/features/auth/schemas";

export default function LoginForm() {
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);
  const [gate, setGate] = useState<string | null>(null);
  const { control, handleSubmit, setFocus, setError, clearErrors, formState } =
    useForm<LoginValues>({
      resolver: zodResolver(loginSchema),
      defaultValues: { email: "", password: "" },
      mode: "onTouched",
    });

  useEffect(() => subscribeProfileGate(setGate), []);

  const submit = () => {
    if (pendingRef.current) return;
    clearErrors("root");
    void handleSubmit(async (values) => {
      pendingRef.current = true;
      setPending(true);
      setAuthHold(true);
      try {
        await signInWithEmail(values.email, values.password);
        setAuthHold(false);
        showToast("Você entrou no CineXP");
        router.replace("/(main)");
      } catch (error) {
        if (!(error instanceof AuthFlowError) || !error.keepHold)
          setAuthHold(false);
        if (error instanceof AuthFlowError && error.unconfirmed) {
          router.push({
            pathname: "/(auth)/verify-email",
            params: { email: values.email.trim() },
          });
          return;
        }
        const message =
          error instanceof Error ? error.message : "Não foi possível entrar";
        setError("root", { message });
      } finally {
        pendingRef.current = false;
        setPending(false);
      }
    })();
  };

  return (
    <View className="w-full gap-gutter-lg rounded border border-outline-variant bg-surface-container-low p-page-margin">
      <View className="w-full gap-gutter-md">
        <FormField
          control={control}
          name="email"
          label="E-mail ou usuário"
          placeholder="lucas@gmail.com"
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => setFocus("password")}
        />
        <FormField
          control={control}
          name="password"
          label="Senha"
          placeholder="********"
          secure
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={submit}
          hint={
            <Text className="text-label-md text-primary">Esqueci a senha</Text>
          }
        />
        <FormNotice message={formState.errors.root?.message ?? gate} />
        <ActionButton
          label="Entrar no CineXP"
          pendingLabel="Entrando"
          pending={pending}
          icon={ArrowRight}
          onPress={submit}
        />
      </View>

      <View className="w-full flex-row items-center gap-gutter-md">
        <View className="h-px flex-1 bg-outline-variant" />
        <Text className="text-body-sm text-on-surface-variant">
          ou acesse rápido
        </Text>
        <View className="h-px flex-1 bg-outline-variant" />
      </View>

      <SocialButtons />
    </View>
  );
}

export function LoginFooter() {
  return (
    <Text className="text-center text-body-md text-on-surface-variant">
      Novo por aqui?{" "}
      <Link href="/register">
        <Text className="text-body-md text-primary">
          Criar conta de cinéfilo
        </Text>
      </Link>
    </Text>
  );
}
