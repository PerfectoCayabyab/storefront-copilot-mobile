# Storefront Copilot Mobile

The native companion app for [Storefront Copilot](https://github.com/PerfectoCayabyab/storefront-copilot) — merchants check revenue, manage products and inventory, review orders, and chat with their store's RAG assistant from their phone.

Built with **React Native + Expo (SDK 57)** and TypeScript by [Perfecto II Cayabyab](https://perfectocayabyab.com/), completing an ecosystem that spans web SaaS ([Storefront Copilot](https://github.com/PerfectoCayabyab/storefront-copilot)), Shopify ([ShopPilot](https://github.com/PerfectoCayabyab/shoppilot)), WordPress ([DraftPilot](https://github.com/PerfectoCayabyab/draftpilot-for-woocommerce)), and mobile.

<p align="center">
  <img src=".github/screenshots/overview.png" width="230" alt="Revenue overview" />
  <img src=".github/screenshots/products.png" width="230" alt="Products with quick-edit" />
  <img src=".github/screenshots/orders.png" width="230" alt="Orders" />
</p>

> Screenshots are the app running against the live [Storefront Copilot](https://storefront-copilot.vercel.app) backend with the seeded "Aurora Outfitters" demo store.

## What it does

- **Overview** — 30-day revenue, order count, low-stock alerts, and a daily revenue chart, aggregated client-side from live Supabase data.
- **Products** — searchable catalog with quick-edit bottom sheet: change price, inventory, and status (active/draft/archived) in two taps.
- **Orders** — recent orders with status chips and pull-to-refresh.
- **Assistant** — the same RAG copilot as the web dashboard (retrieval over pgvector product embeddings + Gemini), with **token-by-token streaming** into the chat UI via `expo/fetch` readable streams.

## Architecture notes

- **Auth**: Supabase email/password with sessions persisted in AsyncStorage. Row Level Security scopes every query to the signed-in merchant.
- **Reads** go straight to Supabase (PostgREST) under RLS; **writes and AI calls** go through the deployed Next.js API using **bearer-token auth** — a mode I added to Storefront Copilot's Supabase server client specifically so native clients (which have no cookie jar shared with the web app) can consume the same API routes.
- **Streaming**: the assistant endpoint returns a raw text stream; the app consumes it with `expo/fetch` + `ReadableStream.getReader()` and appends chunks to the last message as they arrive.
- **Zero backend duplication**: the app is a pure client of the existing SaaS — same database, same RLS policies, same AI pipeline.

## Running it

```bash
npm install
cp .env.example .env   # fill in the Supabase URL + anon key
npx expo start         # scan the QR code with Expo Go, or press w for web
```

Sign up (or sign in), then tap **Create demo store** to seed "Aurora Outfitters" — 16 products and 60 days of orders, identical to the web dashboard's demo data.

## Stack

React Native 0.86 · Expo SDK 57 · TypeScript · React Navigation (bottom tabs) · @supabase/supabase-js (RLS, AsyncStorage sessions) · expo/fetch streaming · Gemini RAG via the Storefront Copilot API
