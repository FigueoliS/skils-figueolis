---
name: figueolis-billing-stripe
description: Padrão de cobrança Figueolis's com Stripe - assinatura self-service com teste grátis, cartão/Pix/boleto, webhook, lembretes por cron, Stripe fake local para desenvolvimento. Carregue quando o projeto cobra assinatura ou mexe em billing.
---

# Billing com Stripe

Módulo OPCIONAL: não faz parte do template base. Quando o projeto cobrar, implemente seguindo esta skill (o compose do template traz o serviço `stripe` comentado, profile `billing`).

## Modelo
- Assinatura self-service; **teste grátis de 30 dias** (`FREE_TRIAL_DAYS=30`), **carência de 3 dias** (`BILLING_GRACE_DAYS=3`), plano padrão (ex.: `BROKER_MONTHLY`).
- Regra no shared (`billing.ts`): `hasPlatformAccess`, `isFreeTrial`, `daysUntil`. A API calcula `subscription.hasAccess`; o painel só exibe (`TrialBar`, `SubscriptionStatusBadge`, `/billing`).
- Planos em coleção `Plans` ligados a Price do Stripe (`STRIPE_PRICE_*`); tela **Planos e preços** (`plans.manage`) cria/atualiza e migra preço.
- Métodos: cartão, Pix e boleto (`STRIPE_SUBSCRIPTION_PAYMENT_METHODS`). Checkout hospedado + portal do cliente.
- `SubscriptionGuard` nas rotas admin; sem acesso ⇒ painel mostra apenas assinatura.

## Rotas `billing/*`
`config` (modo test/live para `TestModeBanner`), `plans`, `me`, `checkout`, `portal`, `reconcile`, `sync`, `webhook` (`@SkipApiKey`, assinatura sobre `rawBody`), `cron/reminders` (protegida por `CRON_SECRET`; também há `billing-scheduler.service.ts` com `BILLING_REMINDERS_INTERVAL_MIN`).

## Webhook: ao tratar evento novo
1. Adicionar em `HANDLED_EVENTS` e no `route()` do `billing.service.ts`.
2. Listar no `HANDLED` de `tools/stripe-local/scenarios.mjs`.
3. Incluir no `--events` do serviço `stripe` do compose.
4. Implementar o disparo em `tools/stripe-local/server.mjs`.
Eventos tratados: `checkout.session.*`, `customer.subscription.*`, `invoice.*`, `payment_intent.*`, `charge.refunded`, `charge.dispute.*`, `customer.deleted`, `price.*`, `product.*`.
Handler idempotente (Stripe reenvia) e tolerante a ordem de chegada; `reconcile`/`sync` corrigem divergências.

## Desenvolvimento local
- **Fake sem conta Stripe**: `pnpm stripe:up | stripe:test | stripe:down | stripe:logs` (override `docker-compose.stripe-local.yml`, código em `tools/stripe-local/{server,scenarios}.mjs`, **zero dependências**, rotas `/__control/*`). A API usa `STRIPE_API_BASE_URL` (só dev) e `THROTTLE_DISABLED=true` (só fora de produção). Banco do fake: `<Banco>_stripe_local`.
- **Stripe CLI real**: `STRIPE_SECRET_KEY=sk_test_... docker compose --profile billing up stripe`; copie o `whsec_...` do log para `STRIPE_WEBHOOK_SECRET` em `apps/api/.env`.
- Chave `sk_test_` ⇒ `billing/config` devolve `mode: "test"` e o painel mostra o banner de pagamento simulado.
- Nunca commitar `sk_live_`/`whsec_`.
