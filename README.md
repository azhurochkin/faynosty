# Faynosty

Faynosty is a small online shop for handmade bags, decorations and toys. Customers can browse the catalogue, add items to a cart, create an account, enter a shipping address, pay by card and look at their orders.

It is a React and TypeScript app built with Vite and Tailwind. Data and sign-in live in Supabase, which the browser talks to directly. Payments use Stripe Checkout in test mode, started by two Supabase Edge Functions.

## Setup

1. Create a Supabase project at supabase.com.
2. Open the SQL editor in the project. Run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`.
3. Open `src/integrations/supabase/client.ts` and replace the two placeholder values with your project URL and anon key (Project Settings, API). Only the anon key goes in this file. Never put the service role key or any Stripe key in the app code.
4. Deploy the two functions with the Supabase CLI:
   - `supabase functions deploy create-checkout`
   - `supabase functions deploy stripe-webhook --no-verify-jwt`
5. Set the function secrets with `supabase secrets set`:
   - `STRIPE_SECRET_KEY`: your Stripe test secret key (starts with `sk_test_`).
   - `SITE_URL`: the address of the deployed shop, for example `https://YOUR-USER.github.io/faynosty`.
   - `STRIPE_WEBHOOK_SECRET`: filled in after step 6.
   - The Supabase URL, anon key and service role key are provided to functions automatically.
6. In the Stripe dashboard (test mode), add a webhook endpoint pointing at `https://YOUR-PROJECT.supabase.co/functions/v1/stripe-webhook` and listen for `checkout.session.completed`. Copy its signing secret into `STRIPE_WEBHOOK_SECRET` (step 5).
7. In the GitHub repository settings, open Pages and set the source to "GitHub Actions". Every push to `master` then builds and publishes the shop at `https://YOUR-USER.github.io/faynosty/`.

## Running locally

```
npm ci
npm run dev
```

Use the Stripe test card `4242 4242 4242 4242` with any future expiry date and any CVC.

## Scripts

- `npm run dev` starts the dev server.
- `npm run build` type-checks and builds into `dist`.
- `npm run preview` serves the built site.
