# Lumière

Dashboard de gestão para clínicas de estética. O Lumière integra com o bot de agendamento Luna, mantido em repositório separado, usando o mesmo projeto Supabase.

## Funcionalidades

- Login por clínica.
- Cadastro e gestão de clientes.
- Cadastro de serviços com duração.
- Agendamentos com alerta de sobreposição de horários.
- Conclusão de agendamentos com valor recebido e observação.
- Financeiro com filtro por período e registro de descontos.
- Configurações da clínica: nome, endereço do link da Luna e horário de funcionamento.

## Stack

- Next.js 16.5 e React 19
- Supabase (Auth e Postgres com RLS)
- Tailwind CSS 4
- Zod e react-hook-form
- Recharts e Sonner

## Rodando localmente

1. Copie `.env.example` para `.env.local` e preencha as variáveis do Supabase e do bot.
2. Instale as dependências: `npm install`.
3. Inicie o servidor: `npm run dev`.

Scripts disponíveis: `npm run lint`, `npm run typecheck` e `npm run build`.

## Segurança e horários

O acesso aos dados é protegido por políticas RLS por `user_id`, e as rotas do dashboard exigem login. O cadastro público está desativado. Os horários são gravados em UTC e exibidos no fuso `America/Sao_Paulo`.

## Manutenção

O Next.js publica correções de segurança mensalmente. Mantenha a dependência na linha 16.5.x e execute `npm audit` mensalmente.
