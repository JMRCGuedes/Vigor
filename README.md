# Vigor

App pessoal de saúde (mobile-first, PT-PT): plano de treino com o equipamento que tens em casa, plano alimentar ajustado ao objetivo, receitas com o que há na despensa, peso/medidas/fotos, metabolismo (BMR/TDEE adaptativo), hábitos e lista de compras.

**Stack (tudo em planos gratuitos):** Next.js 16 · Supabase (base de dados, autenticação, fotos) · Vercel.

## Ecrãs

| Rota | Ecrã |
| --- | --- |
| `/login` | Entrar / criar conta (só é permitida **uma** conta) |
| `/onboarding` | Perfil → objetivo → equipamento e dias → resumo da meta |
| `/` | Hoje: kcal restantes, macros, treino do dia, próxima refeição, água/passos/peso |
| `/metabolismo` | TDEE decomposto, BMR, meta, gráfico ingeridas vs gastas, balanço semanal |
| `/objetivos` | Objetivo principal, previsão, cronograma de marcos, outros objetivos |
| `/treino` | Plano semanal gerado do equipamento, fase, estatísticas, progressão automática |
| `/treino/sessao` | Treino em curso: séries, peso/reps, descanso, trocar exercício |
| `/alimentacao` | Plano do dia (6 refeições), "Comi isto", trocar receita |
| `/registo` | Pesquisa (base local + Open Food Facts), código de barras, frequentes, repetir ontem |
| `/despensa` | O que tenho em casa, validades, código de barras |
| `/receitas` | Sugestões que cabem nas kcal que faltam, ordenadas pelo que tens |
| `/receitas/[id]` | Receita com dose ajustada ao plano, ingredientes em falta → lista de compras |
| `/compras` | Lista gerada do plano dos próximos 7 dias, sem o que já tens |
| `/progresso` | Peso (gráfico, IMC, % gordura est.), medidas, fotos privadas |
| `/habitos` | Água, sono, passos, hábitos diários com sequências |
| `/lembretes` | Notificações push: refeições, água, pesagem, treino |
| `/mais` | Atalhos, equipamento, perfil, sair |

## Como funciona

- **Meta calórica:** Mifflin-St Jeor × fator de atividade + média de treino, ± ajuste pelo ritmo escolhido (7 700 kcal/kg). Com ≥14 dias de registos e pesagens, o TDEE corrige-se com o peso real (`src/lib/calc.ts`).
- **Treino:** cada padrão de movimento (agachamento, empurrar, puxar…) escolhe o melhor exercício para o equipamento marcado; o nº de dias define o split. Progressão dupla: bates o topo das repetições em todas as séries → sobe a carga (`src/lib/training.ts`).
- **Alimentação:** 22 receitas com macros calculados a partir de uma base de ~55 alimentos; as doses escalam para a meta de cada refeição (`src/lib/recipes.ts`, `src/lib/meals.ts`).
- Instala no telemóvel: no Safari/Chrome, "Adicionar ao ecrã principal".

## Lembretes (notificações)

Web Push com chaves VAPID. A chave pública está em `src/lib/push.ts`; a privada e o segredo do cron estão na tabela `app_secrets` (só o service role lê). O `pg_cron` chama a Edge Function `send-reminders` (`supabase/functions/`) a cada 15 min; ela só avisa o que ainda não foi feito (refeição por registar, água abaixo da meta, sem pesagem, treino por fazer num dia de treino). No iPhone é preciso instalar a app no ecrã principal (iOS 16.4+).

## Desenvolvimento

```bash
npm install
npm run dev
```

A URL e a chave publicável do Supabase estão em `src/lib/supabase.ts` (podem ser substituídas por `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). A chave publicável é segura no browser: os dados estão protegidos por RLS (cada linha pertence ao utilizador autenticado).

Esquema da base de dados: `supabase/migrations/`.

## Deploy

1. Vercel → **Add New → Project** → importar `JMRCGuedes/vigor` → **Deploy** (não precisa de variáveis de ambiente).
2. Supabase → **Authentication → URL Configuration**: pôr o endereço da Vercel em *Site URL* (para o link do email de confirmação abrir a app).

Nota: no plano gratuito, o Supabase pausa projetos sem atividade durante 7 dias; basta reativar no painel.
