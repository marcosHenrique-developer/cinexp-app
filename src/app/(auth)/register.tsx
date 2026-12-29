import { Text, View } from "react-native";

import { AuthScaffold } from "@/features/auth/components/auth-scaffold";
import RegisterForm, { RegisterFooter } from "@/features/auth/components/register-form";

export default function RegisterScreen() {
  return (
    <AuthScaffold footer={<RegisterFooter />}>
      <View className="gap-gutter-sm">
        <Text className="text-display-lg-mobile text-on-background">
          Crie sua conta de cinéfilo.
        </Text>
        <Text className="text-body-md text-on-surface-variant">
          Nome, usuário, e-mail e senha. O restante do perfil fica para depois.
        </Text>
      </View>
      <RegisterForm />
    </AuthScaffold>
  );
}
