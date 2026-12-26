# Stripe : reste à faire

## Values to Replace
Aucune valeur factice : les montants sont calculés côté serveur à partir de [lib/reservations.ts](lib/reservations.ts) (`price_data`, pas d'identifiant Price).

## Configured Parameters
Fichier : [app/api/checkout/route.ts](app/api/checkout/route.ts)

| Paramètre | Valeur |
|---|---|
| ui_mode | hosted_page (SDK stripe >= 21) |
| billing_address_collection | auto |
| phone_number_collection | { enabled: false } |
| automatic_tax | { enabled: false } |
| allow_promotion_codes | false |
| submit_type | auto |
| integration_identifier | hosted_web_0001 |
| origin_context | web |

`payment_method_collection` est omis : il ne concerne que les abonnements.
Conservés : mode payment, cartes uniquement, expiration de session, metadata, customer_email.

## Mise en route
1. Base de données : `psql "$DATABASE_URL" -f sql/reservations.sql`
2. Variables Vercel : `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SITE_URL`, `SESSION_SECRET`, `ADMIN_PASSWORD`, `ICAL_ROUSSANNE`, `ICAL_MANSENG`, `ICAL_GITE`, `EMAIL_USER`, `EMAIL_PASS`, `DATABASE_URL`
3. Webhook Stripe : `https://VOTRE-SITE/api/stripe/webhook`, événements `checkout.session.completed` et `checkout.session.expired`
4. Booking / Airbnb : importer `https://VOTRE-SITE/api/ical/roussanne.ics`, `manseng-folies.ics`, `gite.ics`

## Fonctionnement
Le formulaire appelle `/api/checkout`, qui vérifie les dates, les bloque 35 minutes et redirige vers Stripe. Le webhook marque la réservation payée et envoie les e-mails.

Nouveaux fichiers : `app/api/checkout`, `app/api/stripe/webhook`, `app/api/ical`, `app/reservation/merci`, `lib/reservations.ts`, `lib/ical.ts`, `sql/reservations.sql`.

## Test
Clés `sk_test_`, carte `4242 4242 4242 4242`, date future, CVC quelconque.

## Avant la production
- Conditions de vente et d'annulation, taxe de séjour, TVA (à voir avec un comptable).
- Limiter le nombre de tentatives sur la connexion admin, le contact et `/api/checkout`.

Ressources : https://support.stripe.com et https://docs.stripe.com/mcp
