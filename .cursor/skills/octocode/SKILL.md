---
name: octocode
description: Revisa e escreve formulários React Native com Expo no padrão de produção (react-hook-form, Zod, acessibilidade e teclado). Use ao criar ou alterar formulários, TextInput, login, cadastro, validação ou envio de dados no app.
---

# Octocode

Formulários deste app seguem o padrão de produto: um schema, um `useForm`, campos controlados e erro no próprio campo. Não integre API sem pedido explícito.

## Stack

- `react-hook-form` com `Controller` em volta de `TextInput`. No React Native, `register` não liga o input.
- Validação com Zod e `zodResolver`.
- `useForm({ mode: "onTouched", defaultValues })`. Todo campo começa com string vazia, nunca `undefined`.
- `handleSubmit` só navega ou envia quando o schema passa.

## Onde fica o código

- Schema e tipo inferido: `src/features/<feature>/schemas.ts`.
- Campo visual: componente da feature, sem regra de negócio.
- A tela ou o form só declara `useForm`, o schema e o que acontece no submit válido.

## Campo

Cada input expõe `value`, `onChangeText`, `onBlur`, `ref` e `error`.

- Mensagem de erro abaixo do campo, com `text-error`. Borda do campo inválido usa `border-error`.
- `accessibilityLabel` igual ao rótulo. O texto do erro usa `accessibilityLiveRegion="polite"`.
- E-mail: `keyboardType="email-address"`, `autoComplete="email"`, `textContentType="emailAddress"`, `autoCapitalize="none"`, `autoCorrect={false}`.
- Senha: `autoComplete="password"` ou `"password-new"`, `textContentType="password"` ou `"newPassword"`. O olho de mostrar senha fica no estado local do campo.
- Nome: `autoCapitalize="words"`, `autoComplete="name"`, `textContentType="name"`.
- Usuário: `autoCapitalize="none"`, `autoComplete="username"`, `autoCorrect={false}`.
- `returnKeyType="next"` nos campos do meio e `"done"` no último. `onSubmitEditing` chama `setFocus` do próximo campo. O último campo dispara `handleSubmit`.

## Validação

- Mensagens em português, uma por campo.
- `trim` em texto. E-mail com formato de e-mail. Senha de conta nova com no mínimo 8 caracteres. Confirmação de senha com `refine` no campo `confirmPassword`.
- Usuário do CineXP: `^[a-z0-9_]{3,20}$`. Nome de exibição: 1 a 60 caracteres depois do trim.
- Login entra com e-mail e senha. Se o valor não for e-mail, a mensagem é "Use o e-mail da conta para entrar".
- Não use `Alert` para erro de campo nem para falha de login ou cadastro. Essas mensagens ficam no formulário.

## O que não fazer

- Um `useState` por campo.
- Validar só no botão com `if` solto.
- Enviar o formulário com campo vazio ou só com espaços.
- Mudar classes visuais do design system para “corrigir” o form.
- Chamar outro serviço além de `src/features/auth/auth-service.ts` no login e no cadastro.
