import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe e-mail ou usuário")
    .refine(
      (value) => z.string().email().safeParse(value).success,
      "Use o e-mail da conta para entrar",
    ),
  password: z.string().min(1, "Informe a senha"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Informe seu nome")
      .max(60, "Use no máximo 60 caracteres"),
    username: z
      .string()
      .trim()
      .regex(
        /^[a-z0-9_]{3,20}$/,
        "Use 3 a 20 caracteres: letras minúsculas, números e _",
      ),
    email: z.string().trim().email("Informe um e-mail válido"),
    password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres"),
    confirmPassword: z.string().min(1, "Confirme a senha"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
