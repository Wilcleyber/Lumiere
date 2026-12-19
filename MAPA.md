# Mapa do projeto Lumière

Aplicação de gestão para clínicas de estética, construída com Next.js App Router, React, Supabase, Tailwind CSS, Zod, React Hook Form, Recharts e Sonner.

As pastas entre parênteses, como `(auth)` e `(dashboard)`, organizam páginas sem fazer parte da URL.

## Tive um problema com... → vou em...

| Problema | Arquivo principal | Arquivos relacionados |
|---|---|---|
| Entrada no sistema e redirecionamento inicial | `app/page.tsx` | `app/(auth)/login/page.tsx`, `lib/actions/auth.ts` |
| Login ou saída da conta | `app/(auth)/login/page.tsx` | `lib/actions/auth.ts`, `lib/supabase/server.ts` |
| Acesso a páginas protegidas e sessão | `proxy.ts` | `lib/supabase/server.ts`, `app/(dashboard)/layout.tsx` |
| Menu lateral e navegação entre áreas | `components/layout/sidebar.tsx` | `app/(dashboard)/layout.tsx`, `lib/actions/auth.ts` |
| Cadastro ou remoção de cliente | `components/forms/client-form.tsx` | `lib/validators/client.ts`, `lib/actions/clients.ts`, `components/ui/delete-button.tsx` |
| Listagem de clientes | `app/(dashboard)/clients/page.tsx` | `components/forms/client-form.tsx`, `components/ui/delete-button.tsx` |
| Cadastro ou remoção de serviço | `components/forms/service-form.tsx` | `lib/validators/service.ts`, `lib/actions/services.ts`, `components/ui/delete-button.tsx` |
| Listagem de serviços | `app/(dashboard)/services/page.tsx` | `components/forms/service-form.tsx`, `components/ui/delete-button.tsx` |
| Criar agendamento e verificar sobreposição | `lib/actions/appointments.ts` | `components/forms/appointment-form.tsx`, `lib/validators/appointment.ts`, `lib/utils/datetime.ts` |
| Tela da agenda, cancelamento e exclusão | `app/(dashboard)/appointments/page.tsx` | `lib/actions/appointments.ts`, `components/ui/action-button.tsx` |
| Concluir atendimento, valor recebido e observação | `components/modals/complete-appointment-modal.tsx` | `lib/actions/appointments.ts`, `app/(dashboard)/finances/page.tsx` |
| Indicadores e próximos horários | `app/(dashboard)/dashboard/page.tsx` | `lib/utils/datetime.ts` |
| Período, extrato ou métricas financeiras | `app/(dashboard)/finances/page.tsx` | `components/ui/date-range-filter.tsx`, `components/ui/finance-chart.tsx`, `lib/utils/datetime.ts` |
| Gráfico de faturamento | `components/ui/finance-chart.tsx` | `app/(dashboard)/finances/page.tsx` |
| Nome, endereço público e horário da clínica | `app/(dashboard)/settings/page.tsx` | `components/forms/clinic-form.tsx`, `components/forms/clinic-hours-form.tsx`, `lib/actions/clinic.ts` |
| Formato de data, hora ou fuso | `lib/utils/datetime.ts` | `lib/actions/appointments.ts`, páginas de agenda e financeiro |
| Conexão com o Supabase no servidor ou navegador | `lib/supabase/server.ts` | `lib/supabase/client.ts`, `proxy.ts`, `.env.example` |
| Estilo global, fonte, idioma ou notificações | `app/globals.css`, `app/layout.tsx` | `postcss.config.mjs` |
| Dependências, scripts, TypeScript ou lint | `package.json` | `package-lock.json`, `tsconfig.json`, `next.config.mjs`, `eslint.config.mjs` |

## Rotas URL → arquivo

| URL | Arquivo | Uso |
|---|---|---|
| `/` | `app/page.tsx` | Redireciona para `/dashboard` se houver sessão; caso contrário, para `/login`. |
| `/login` | `app/(auth)/login/page.tsx` | Tela de entrada. |
| `/dashboard` | `app/(dashboard)/dashboard/page.tsx` | Resumo operacional e próximos agendamentos. |
| `/appointments` | `app/(dashboard)/appointments/page.tsx` | Agenda, criação, conclusão, cancelamento e exclusão. |
| `/clients` | `app/(dashboard)/clients/page.tsx` | Cadastro, listagem e remoção de clientes. |
| `/services` | `app/(dashboard)/services/page.tsx` | Cadastro, listagem e remoção de serviços. |
| `/finances` | `app/(dashboard)/finances/page.tsx` | Faturamento, filtros, gráfico e extrato. |
| `/settings` | `app/(dashboard)/settings/page.tsx` | Dados e horário de funcionamento da clínica. |

## Mapa por área

### Autenticação e acesso

- `app/(auth)/login/page.tsx` — formulário e apresentação da tela de entrada.
- `lib/actions/auth.ts` — `signIn` e `signOut`, usando Supabase Auth.
- `app/page.tsx` — direciona a pessoa conforme a sessão atual.
- `proxy.ts` — atualiza cookies/sessão e protege as rotas do dashboard; sem sessão redireciona para `/login`.
- `app/(dashboard)/layout.tsx` — verifica a sessão e monta o layout autenticado.
- `lib/supabase/server.ts` — cliente Supabase para componentes de servidor e actions.

### Clientes

- `app/(dashboard)/clients/page.tsx` — lista clientes e compõe o formulário.
- `components/forms/client-form.tsx` — formulário de cadastro.
- `lib/validators/client.ts` — validação dos campos.
- `lib/actions/clients.ts` — cria e remove clientes, preservando registros com atendimentos concluídos.
- `components/ui/delete-button.tsx` — confirmação e feedback de remoção.

### Serviços

- `app/(dashboard)/services/page.tsx` — lista serviços.
- `components/forms/service-form.tsx` — formulário de nome, descrição, preço e duração.
- `lib/validators/service.ts` — validação dos campos.
- `lib/actions/services.ts` — cria e remove serviços.
- `components/ui/delete-button.tsx` — confirmação e feedback de remoção.

### Agendamentos

- `app/(dashboard)/appointments/page.tsx` — lista os horários pendentes e reúne as ações.
- `components/forms/appointment-form.tsx` — seleção de cliente/serviço, data, hora e observação.
- `lib/validators/appointment.ts` — validação do formulário.
- `lib/actions/appointments.ts` — cria, conclui, cancela e remove agendamentos; ao criar verifica sobreposição e registra preço/duração vigentes.
- `components/modals/complete-appointment-modal.tsx` — registra valor recebido e observação de conclusão.
- `components/ui/action-button.tsx` — confirmação e feedback para ações da agenda.

### Financeiro

- `app/(dashboard)/finances/page.tsx` — consulta atendimentos concluídos, calcula faturamento, ticket médio e descontos, e exibe o extrato.
- `components/ui/date-range-filter.tsx` — períodos predefinidos e intervalo personalizado de até 31 dias.
- `components/ui/finance-chart.tsx` — gráfico de faturamento com Recharts.
- A conclusão financeira é registrada pela action de agendamento em `lib/actions/appointments.ts`.

### Configurações/clínica

- `app/(dashboard)/settings/page.tsx` — compõe as configurações e apresenta o endereço público da clínica.
- `components/forms/clinic-form.tsx` — altera nome e endereço público (slug).
- `components/forms/clinic-hours-form.tsx` — altera dias, abertura, fechamento e intervalo dos horários.
- `lib/actions/clinic.ts` — encontra/cria dados iniciais da clínica e salva seus dados e horários.

### Banco/Supabase

- `lib/supabase/server.ts` — cliente Supabase com cookies para o servidor.
- `lib/supabase/client.ts` — fábrica de cliente Supabase para navegador.
- `proxy.ts` — cliente de sessão usado no controle de acesso.
- Tabelas consultadas no código: `clinics`, `clients`, `services` e `appointments`.
- O isolamento de dados segue `user_id`, com políticas RLS no Supabase; as actions também associam ou filtram registros pelo usuário autenticado.
- Relações retornadas pelo Supabase podem vir como objeto ou lista; `one()` normaliza esse formato nos pontos de consumo em `lib/actions/appointments.ts` e `app/(dashboard)/finances/page.tsx`.

### Utilitários de data/fuso

- `lib/utils/datetime.ts` — conversão de entrada local, formatação de data/hora e cálculo do intervalo diário.
- Horários são armazenados em UTC no banco e apresentados em `America/Sao_Paulo` por meio de `lib/utils/datetime.ts`.
- `OFFSET` e `APP_TIMEZONE` ficam centralizados nesse módulo.

### Layout/estilo

- `app/layout.tsx` — layout raiz, metadados, fonte Inter e notificações Sonner.
- `app/(dashboard)/layout.tsx` — estrutura das páginas autenticadas.
- `components/layout/sidebar.tsx` — menu, clínica ativa e saída da conta.
- `app/globals.css` — estilos globais e importação do Tailwind.
- `components/ui/action-button.tsx` e `components/ui/delete-button.tsx` — controles reutilizáveis de ação.

### Configuração do projeto

- `package.json` e `package-lock.json` — scripts, versões e dependências.
- `next.config.mjs` — configuração do Next.js.
- `tsconfig.json` — TypeScript e alias `@/` apontando para a raiz.
- `eslint.config.mjs` — regras de lint.
- `postcss.config.mjs` — integração Tailwind/PostCSS.
- `.env.example` — nomes das variáveis de ambiente necessárias, sem valores de acesso.
- `README.md` — visão geral, instalação e operação local.

## Fluxos principais

**Entrar e navegar:** `/` verifica a sessão → direciona a `/login` ou `/dashboard` → `proxy.ts` e `app/(dashboard)/layout.tsx` verificam o acesso → `components/layout/sidebar.tsx` oferece as áreas internas.

**Cadastrar cliente:** `/clients` → `ClientForm` → `clientSchema` → `createClientAction` → tabela `clients`.

**Cadastrar serviço:** `/services` → `ServiceForm` → `serviceSchema` → `createServiceAction` → tabela `services`.

**Agendar:** `/appointments` carrega clientes e serviços → `AppointmentForm` valida os dados → `createAppointmentAction` verifica sessão, entidades e conflitos → grava um agendamento `pending` com data UTC e valores vigentes.

**Concluir ou cancelar:** a agenda chama a action apropriada → a conclusão registra valor final, observação e instante da conclusão; o cancelamento atualiza o status. A conclusão aparece no dashboard e no financeiro.

**Consultar financeiro:** `/finances` filtra registros concluídos pelo período → agrega valores por dia e monta extrato/gráfico; `DateRangeFilter` atualiza os parâmetros da URL.

**Configurar clínica:** `/settings` carrega os dados por `ensureClinic` → formulários chamam actions para atualizar identificação/endereço ou horário de funcionamento.

## Convenções do projeto

- Horários são gravados em UTC no banco e exibidos em `America/Sao_Paulo` via `lib/utils/datetime.ts`.
- Relações do Supabase são normalizadas com `one()` quando a resposta pode conter objeto ou lista.
- Actions seguem o padrão `{ success: true }` em caso de sucesso ou `{ error: string }` em caso de falha. Há retornos adicionais onde o fluxo precisa de dados: criação de agendamento pode retornar `{ conflict, message }`, atualização da clínica inclui o `slug`, e actions de autenticação redirecionam.
- A separação dos registros é baseada em `user_id` e em políticas RLS.
- `proxy.ts` protege as rotas do dashboard e redireciona sessões ausentes para `/login`.
