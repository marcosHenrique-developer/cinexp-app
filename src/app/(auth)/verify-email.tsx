import { Redirect, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { AuthScaffold } from "@/features/auth/components/auth-scaffold";
import VerifyEmailForm, {
  VerifyEmailFooter,
} from "@/features/auth/components/verify-email-form";

export default function VerifyEmailScreen() {
  const { email, sent } = useLocalSearchParams<{ email?: string; sent?: string }>();

  if (!email) return <Redirect href="/login" />;

  return (
    <AuthScaffold footer={<VerifyEmailFooter />}>
      <View className="gap-gutter-sm">
        <Text className="text-display-lg-mobile text-on-background">
          Confirme seu e-mail.
        </Text>
        <Text className="text-body-md text-on-surface-variant">
          Digite o código de 6 dígitos que enviamos para{" "}
          <Text className="text-label-lg text-on-surface">{email}</Text>.
        </Text>
      </View>
      <VerifyEmailForm email={email} codeAlreadySent={sent === "1"} />
    </AuthScaffold>
  );
}
