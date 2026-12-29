import { Text, View } from "react-native";

import { AuthScaffold } from "@/features/auth/components/auth-scaffold";
import LoginForm, { LoginFooter } from "@/features/auth/components/login-form";

export default function LoginScreen() {
  return (
    <AuthScaffold footer={<LoginFooter />}>
      <View className="gap-gutter-sm">
        <Text className="text-display-lg-mobile text-on-background">
          Cada sessão merece uma crítica à altura.
        </Text>
        <Text className="text-body-md text-on-surface-variant">
          Compare a nota do IMDb, registre suas estrelas e acompanhe o diário de quem
          entende de cinema.
        </Text>
      </View>
      <LoginForm />
    </AuthScaffold>
  );
}
