import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Text, View } from "react-native";

import { showToast } from "@/components/toast";
import { ActionButton } from "@/components/ui/action-button";
import { setAuthHold } from "@/features/auth/auth-hold";
import { AuthFlowError, createAccount } from "@/features/auth/auth-service";
import { FormField, FormNotice } from "@/features/auth/components/auth-fields";
import { registerSchema, type RegisterValues } from "@/features/auth/schemas";

export default function RegisterForm() {
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);
  const { control, handleSubmit, setFocus, setError, clearErrors, formState } =
    useForm<RegisterValues>({
      resolver: zodResolver(registerSchema),
      defaultValues: {
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
      },
      mode: "onTouched",
    });

  const submit = () => {
    if (pendingRef.current) return;
    clearErrors("root");
    void handleSubmit(async (values) => {
      pendingRef.current = true;
      setPending(true);
      setAuthHold(true);
      try {
        const result = await createAccount(values);
        if (result === "confirm") {
          setAuthHold(false);
          showToast("Enviamos um código para o seu e-mail");
          router.replace({
            pathname: "/(auth)/verify-email",
            params: { email: values.email.trim(), sent: "1" },
          });
          return;
        }
        setAuthHold(false);
        showToast("Conta criada");
        router.replace("/(main)");
      } catch (error) {
        if (!(error instanceof AuthFlowError) || !error.keepHold)
          setAuthHold(false);
        const message =
          error instanceof Error
            ? error.message
            : "Não foi possível criar a conta";
        if (error instanceof AuthFlowError && error.field) {
          setError(error.field, { message });
          return;
        }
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
          name="name"
          label="Nome"
          placeholder="Lucas Ferreira"
          autoCapitalize="words"
          autoCorrect
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => setFocus("username")}
        />
        <FormField
          control={control}
          name="username"
          label="Usuário"
          placeholder="lucas_cinefilo"
          autoComplete="username"
          textContentType="username"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => setFocus("email")}
        />
        <FormField
          control={control}
          name="email"
          label="E-mail"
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
          autoComplete="password-new"
          textContentType="newPassword"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => setFocus("confirmPassword")}
        />
        <FormField
          control={control}
          name="confirmPassword"
          label="Confirmar senha"
          placeholder="********"
          secure
          autoComplete="password-new"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={submit}
        />
        <FormNotice message={formState.errors.root?.message} />
        <ActionButton
          label="Criar conta"
          pendingLabel="Criando conta"
          pending={pending}
          icon={ArrowRight}
          onPress={submit}
        />
      </View>
    </View>
  );
}

export function RegisterFooter() {
  return (
    <Text className="text-center text-body-md text-on-surface-variant">
      Já tem conta?{" "}
      <Link href="/login">
        <Text className="text-body-md text-primary">Entrar no CineXP</Text>
      </Link>
    </Text>
  );
}
