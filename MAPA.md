# 🗺️ MAPA DO PROJETO — Lumière (schedly-ai)

Sistema de gestão para clínicas de estética: clientes, serviços, agendamentos, financeiro e assistente de IA.
**Stack:** Next.js 14 (App Router) + Supabase (banco/auth) + Tailwind 4 + Zod + react-hook-form + Recharts + Gemini.

> Como usar: procure o seu problema na seção **"Tive um problema com... → vou em..."** logo abaixo.

---

## 🔎 ATALHO RÁPIDO: "Tive um problema com... → vou em..."

| Problema | Arquivo principal | Arquivos relacionados |
|---|---|---|
| **Formulário de cadastro de cliente** (visual, campos, validação) | `components/forms/client-form.tsx` | `lib/validators/client.ts` (regras), `lib/actions/clients.ts` (salvar) |
| Tela/lista de clientes | `app/(dashboard)/clients/page.tsx` | `components/forms/client-form.tsx` |
| Cliente não salva / erro ao salvar ou deletar | `lib/actions/clients.ts` | `lib/supabase/server.ts` |
| Regra de validação de cliente (nome mín. 3, telefone mín. 10) | `lib/validators/client.ts` | — |
| **Formulário de cadastro de serviço** | `components/forms/service-form.tsx` | `lib/validators/service.ts`, `lib/actions/services.ts` |
| Tela/lista de serviços | `app/(dashboard)/services/page.tsx` | `components/forms/service-form.tsx` |
| Serviço não salva / não deleta | `lib/actions/services.ts` | — |
| **Formulário de novo agendamento** | `components/forms/appointment-form.tsx` | `lib/validators/appointment.ts`, `lib/actions/appointments.ts` |
| Tela de agendamentos (lista, botões) | `app/(dashboard)/appointments/page.tsx` | `components/modals/complete-appointment-modal.tsx`, `components/ui/action-button.tsx` |
| Modal de finalizar atendimento / valor recebido | `components/modals/complete-appointment-modal.tsx` | `lib/actions/appointments.ts` (`completeAppointmentAction`) |
| Botões ✖ cancelar / 🗑️ deletar agendamento | `components/ui/action-button.tsx` | `lib/actions/appointments.ts` |
| Lógica de agendamento (criar, concluir, cancelar, deletar) | `lib/actions/appointments.ts` | — |
| Tela de login | `app/(auth)/login/page.tsx` | `lib/actions/auth.ts` |
| Tela de cadastro de usuário (criar conta) | `app/(auth)/register/page.tsx` | `lib/actions/auth.ts` |
| Login/logout/cadastro não funcionam (lógica) | `lib/actions/auth.ts` | `lib/supabase/server.ts` |
| Usuário é jogado pro login / redirecionamento errado | `middleware.ts` | `app/page.tsx` |
| Menu lateral (sidebar), botão Sair | `app/(dashboard)/layout.tsx` | — |
| Painel inicial (cards, "próximos da fila") | `app/(dashboard)/dashboard/page.tsx` | — |
| Tela financeira (métricas, extrato) | `app/(dashboard)/finances/page.tsx` | `components/ui/finance-chart.tsx` |
| Gráfico de receita (7 dias) | `components/ui/finance-chart.tsx` | dados montados em `finances/page.tsx` |
| Tela do Assistente IA (chat, botões de análise) | `app/(dashboard)/ai/page.tsx` | `app/api/ai/chat/route.ts` |
| IA não responde / erro "IA indisponível" | `app/api/ai/chat/route.ts` | `.env` (chave `GOOGLE_GENERATIVE_AI_API_KEY`) |
| Conexão com banco / sessão do Supabase | `lib/supabase/server.ts` (servidor), `lib/supabase/client.ts` (navegador) | `.env` |
| Cores, fonte, estilo global | `app/globals.css`, `app/layout.tsx` | `postcss.config.mjs` |
| Título da aba, idioma da página | `app/layout.tsx` | — |
| Erro de build / dependências | `package.json`, `tsconfig.json`, `next.config.mjs` | `eslint.config.mjs` |

---

## 🌐 ROTAS (URL → arquivo)

> Pastas entre parênteses `(auth)` e `(dashboard)` são só agrupamento: **não aparecem na URL**.

| URL | Arquivo |
|---|---|
| `/` | `app/page.tsx` (redireciona: logado → `/dashboard`, senão → `/login`) |
| `/login` | `app/(auth)/login/page.tsx` |
| `/register` | `app/(auth)/register/page.tsx` |
| `/dashboard` | `app/(dashboard)/dashboard/page.tsx` |
| `/appointments` | `app/(dashboard)/appointments/page.tsx` |
| `/clients` | `app/(dashboard)/clients/page.tsx` |
| `/services` | `app/(dashboard)/services/page.tsx` |
| `/finances` | `app/(dashboard)/finances/page.tsx` |
| `/ai` | `app/(dashboard)/ai/page.tsx` |
| `POST /api/ai/chat` | `app/api/ai/chat/route.ts` |

---

## 🧩 MAPA POR ÁREA

### 1) Autenticação (login, cadastro, sessão)
- `app/(auth)/login/page.tsx` — tela de login (inclui botão "Acesso Rápido (Demo)" que preenche demo@lumiere.com).
- `app/(auth)/register/page.tsx` — tela de criar conta (valida e-mail e senha mín. 6 com Zod).
- `lib/actions/auth.ts` — `signUp`, `signIn`, `signOut` (conversa com Supabase Auth).
- `middleware.ts` — roda em toda requisição: renova sessão, bloqueia `/dashboard` para deslogado e tira usuário logado de `/login` e `/register`.
- `app/page.tsx` — porta de entrada, só redireciona.

### 2) Clientes
- `components/forms/client-form.tsx` — **interface do cadastro** (campos nome/telefone, mensagens de erro, botão).
- `lib/validators/client.ts` — regras de validação (Zod).
- `lib/actions/clients.ts` — `createClientAction` e `deleteClientAction` (gravam na tabela `clients`).
- `app/(dashboard)/clients/page.tsx` — página: formulário + lista + botão remover.

### 3) Serviços
- `components/forms/service-form.tsx` — formulário (nome, preço, duração).
- `lib/validators/service.ts` — regras (nome mín. 3, preço ≥ 0, duração ≥ 1).
- `lib/actions/services.ts` — `createServiceAction`, `deleteServiceAction` (tabela `services`).
- `app/(dashboard)/services/page.tsx` — página: formulário + cardápio de serviços.

### 4) Agendamentos
- `components/forms/appointment-form.tsx` — formulário (cliente, serviço, data/hora, observações).
- `lib/validators/appointment.ts` — regras do formulário.
- `lib/actions/appointments.ts` — `createAppointmentAction` (congela preço em `price_at_time`), `completeAppointmentAction` (grava `final_price`, `completed_at`, status `completed`), `deleteAppointmentAction`, `updateAppointmentStatus` (usado p/ cancelar).
- `components/modals/complete-appointment-modal.tsx` — janela "Finalizar Atendimento" (valor recebido + observações).
- `components/ui/action-button.tsx` — botão genérico que chama uma action (cancelar/deletar).
- `app/(dashboard)/appointments/page.tsx` — página: formulário + lista de pendentes (marca "Atrasado").

### 5) Financeiro
- `app/(dashboard)/finances/page.tsx` — busca agendamentos `completed` dos últimos 30 dias; calcula faturamento, ticket médio, nº de serviços, extrato; monta dados do gráfico; gera os links para a IA.
- `components/ui/finance-chart.tsx` — gráfico de barras (Recharts).

### 6) Inteligência Artificial
- `app/(dashboard)/ai/page.tsx` — chat + execução automática quando vem do Financeiro (`?mode=7days|today&data=...`); monta os prompts.
- `app/api/ai/chat/route.ts` — endpoint servidor que chama o Gemini (`gemini-2.5-flash`).
- `lib/actions/ai.ts` — respostas **simuladas** (`askAI`); parece **não estar em uso** hoje.
- `lib/utils/ai-cleaner.ts` — cópia da função `sanitizeFinanceData`; **não é exportada nem importada** (a versão usada está dentro de `finances/page.tsx`).

### 7) Estrutura geral / layout
- `app/layout.tsx` — layout raiz (HTML, fonte Inter, título "Schedly AI").
- `app/(dashboard)/layout.tsx` — sidebar + área de conteúdo de todas as telas internas.
- `app/globals.css` — Tailwind + variáveis de cor.

### 8) Banco de dados (Supabase)
- `lib/supabase/server.ts` — cliente para Server Components/Actions (usa cookies).
- `lib/supabase/client.ts` — cliente para o navegador (não é usado em nenhum arquivo enviado).
- Tabelas usadas no código: `clients`, `services`, `appointments` (e `auth.users`).

### 9) Configuração e arquivos de apoio
- `package.json` / `package-lock.json` — dependências e scripts.
- `tsconfig.json` — TypeScript (alias `@/` = raiz do projeto).
- `next.config.mjs`, `postcss.config.mjs`, `eslint.config.mjs` — configs.
- `.gitignore`, `LICENSE`, `README.md` — projeto/documentação.
- `public/*.svg` — ícones padrão do Next (globe, next, vercel, window, file); não usados nas telas.
- `.env` (não enviado, mas necessário): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`.

---

## 🔁 FLUXO TÍPICO (para entender quem chama quem)

**Cadastrar cliente:**
`clients/page.tsx` → `client-form.tsx` (valida com `validators/client.ts`) → `actions/clients.ts` → Supabase (`clients`)

**Agendar → concluir → financeiro → IA:**
`appointment-form.tsx` → `createAppointmentAction` → (pendente) → `complete-appointment-modal.tsx` → `completeAppointmentAction` → (completed) → `finances/page.tsx` → link → `ai/page.tsx` → `api/ai/chat/route.ts` → Gemini

---

## ⚠️ PONTOS DE ATENÇÃO ENCONTRADOS (úteis para futuros bugs)

1. **Caminhos de `revalidatePath` desatualizados** — `lib/actions/clients.ts` e `services.ts` usam `/dashboard/clients` e `/dashboard/services`, mas as rotas reais são `/clients` e `/services`. A lista pode não atualizar sozinha após cadastrar/remover. (Em `appointments.ts` usam `/dashboard`, que também não atualiza `/appointments`.)
2. **Middleware só protege `/dashboard`** — `/clients`, `/appointments`, `/services`, `/finances` e `/ai` não estão na checagem de `middleware.ts` (as consultas ao banco só funcionam logado, mas a tela abre).
3. **Exclusões sem filtro de dono** — `deleteClientAction`, `deleteServiceAction` e `updateAppointmentStatus` não filtram por `user_id` nem checam login (dependem das regras RLS do Supabase).
4. **Seleção de data de "hoje" no Financeiro** — `finances/page.tsx` pode divergir do horário local por usar fuso do servidor; atenção se os números do dia parecerem errados.
5. **Código sem uso** — `lib/actions/ai.ts`, `lib/utils/ai-cleaner.ts`, `lib/supabase/client.ts`.
6. **README desatualizado** — cita Next 15 e Gemini 2.0 Flash; o projeto usa Next 14.2.15 e `gemini-2.5-flash`. Além disso, o `next 14.2.15` tem aviso de vulnerabilidade no `package-lock.json`.
7. **Possível dado exposto na URL** — o Financeiro envia os dados para a IA via query string (`/ai?data=...`), o que pode ficar longo e ficar no histórico do navegador.
8. **Login** — o `signIn` termina com `redirect`; no `login/page.tsx` o `alert` de erro só aparece quando a action retorna `error`.
