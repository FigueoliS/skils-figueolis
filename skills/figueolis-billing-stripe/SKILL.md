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

## Itens extras por quantidade (ex.: vagas adicionais)

- Preço e quantidade incluída ficam no plano (editáveis pelo super admin), nunca no código.
- No Stripe, o extra é um item da assinatura com `metadata.kind` próprio e `quantity` = unidades extras; o webhook sincroniza a quantidade para o banco.
- Só vale com assinatura recorrente no cartão; em teste grátis ou Pix pré-pago, negue com 402 e código de erro explícito.
- Ao aumentar, use `create_prorations` e confirme o valor com o usuário (`confirmExtraCharge`). Ao reduzir, use `proration_behavior: none` (sem crédito, a próxima fatura já vem menor) e guarde a quantidade paga + data (`currentPeriodEnd`) para o usuário reaproveitar a vaga até o fim do período sem pagar de novo; encerrada a assinatura, a folga zera.
- Atualize o fake local (`subscriptions.update` com itens) junto.

## Desenvolvimento local
- **Fake sem conta Stripe**: `pnpm stripe:up | stripe:test | stripe:down | stripe:logs` (parte do `docker-compose.yml` padrão, entrega no hub local em `hub:3400/api/webhook`, código em `tools/stripe-local/{server,scenarios}.mjs`, **zero dependências**, rotas `/__control/*`). A API usa `STRIPE_API_BASE_URL` (só dev) e `THROTTLE_DISABLED=true` (só fora de produção). `pnpm up` já sobe fake + hub; `STRIPE_WEBHOOK_SECRET` local é o secret hub->app (`hub_local_<sigla>_...`).
- **Stripe CLI real**: `STRIPE_SECRET_KEY=sk_test_... docker compose --profile billing up stripe`; copie o `whsec_...` do log para `STRIPE_WEBHOOK_SECRET` em `apps/api/.env`.
- Chave `sk_test_` ⇒ `billing/config` devolve `mode: "test"` e o painel mostra o banner de pagamento simulado.
- Nunca commitar `sk_live_`/`whsec_`.

## Hub de webhooks
Todos os apps compartilham UMA conta Stripe e UM endpoint na Stripe: o app `stripe-webhook-hub` (repo `figueolis/stripe-webhook-hub`, Nest stateless) em `POST /api/webhook`. Ele valida a assinatura com o seu `STRIPE_WEBHOOK_SECRET`, escolhe o(s) destino(s) e reencaminha.

**Contrato**
- Roteamento: `metadata.app` do objeto do evento (igual à sigla minúscula do app, ver regra abaixo); sem dono => broadcast para todos os destinos.
- Encaminha o MESMO corpo cru para `POST /api/billing/webhook` de cada API, com `Stripe-Signature: t=<unix>,v1=HMAC-SHA256(secretDoDestino, "${t}.${rawBody}")`.
- Qualquer destino falhou => o hub responde **502** e a Stripe reenvia. Por isso o handler da API TEM que ser idempotente (`billing-event`).
- Destinos no hub: env `TARGETS` = JSON `[{"app":"ma","url":"https://api.ma.com/api/billing/webhook","secretEnv":"HUB_SECRET_MA"}]`.
- Na API nada muda: mesmo controller, mesmo `constructEvent` sobre `rawBody`. Só `STRIPE_WEBHOOK_SECRET` passa a ser o **secret compartilhado com o hub** (`openssl rand -hex 32`; no hub vira `HUB_SECRET_<SIGLA>`), não mais o `whsec_` da Stripe.
- O endpoint continua aceitando assinatura Stripe real: trocar o `STRIPE_WEBHOOK_SECRET` de volta para o `whsec_` e apontar o endpoint da Stripe para a API = rollback (modo direto).

**Regra `metadata.app`**: toda API define `export const BILLING_APP_ID = '<sigla minúscula>'` (ex.: `'ma'`) em `billing.constants.ts` e grava `metadata: { app: BILLING_APP_ID }` na Checkout Session (`metadata`), em `subscription_data.metadata` e no `customer` (`stripe.customers.create`). Sem isso o evento cai no fallback por price id ou em broadcast. Nunca escreva a sigla literal em outro lugar.

**Checklist: nova app no hub**
1. API: `BILLING_APP_ID` + metadata nas 3 criações (Checkout, subscription_data, customer); teste unitário que confere o metadata.
2. Gerar o secret: `openssl rand -hex 32`; gravá-lo como `STRIPE_WEBHOOK_SECRET` da API.
3. Hub: env `HUB_SECRET_<SIGLA>` com o mesmo valor e nova entrada em `TARGETS` (`app`, `url`, `secretEnv`).
4. Preços/planos criados pelo admin do app também gravam `metadata.app` (product e price); o hub não tem mapa de price.
5. Redeploy do hub e da API; reenviar um evento de teste e conferir 200 no hub e o `billing-event` gravado.
6. Documentar no `BILLING.md`/`DEPLOYMENT.md` do produto.

**Modos test/live**: um hub por modo (secrets e endpoint da Stripe distintos): test com `sk_test_`/`whsec_` de teste e destinos de homologação; live com os de produção. Nunca misture destinos de test e live no mesmo hub. Local: o fake (`tools/stripe-local`) e a Stripe CLI continuam falando direto com a API (modo direto), sem hub.
