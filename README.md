# 点餐系统 · Can the kitchen trust the cart?

Two servings of fried rice and a lemonade cost **¥52** on the [seed menu](prisma/seed.ts). In this Next.js teaching demo, three interfaces need to agree on the same order even if the menu changes while the customer is choosing.

| At checkout | Who decides? | Observable result |
| --- | --- | --- |
| 2 × ¥22 + 1 × ¥8 | The server reads the current SQLite prices. | A ¥52 order with three items |
| The browser supplies a different price | Order parsing keeps the dish ID and quantity. | The stored price wins. |
| The kitchen removes a dish | The endpoint checks availability. | HTTP 409 and the cart stays available. |

The most interesting boundary is the interval between selecting a dish and confirming it. If a dish goes away, a clear failure lets the customer revise their decision. Preserving the cart is part of that interaction.

## Two views of the order

**Customer** · [Cart](src/app/cart/page.tsx) → [order validation](src/app/api/orders/route.ts) → `/orders`, refreshed every five seconds.

**Kitchen** · `/admin/orders` moves an order through 已下单 → 制作中 → 已完成 → 已取餐. Menu changes live under `/admin/menu`. The prototype uses a JWT session, Prisma and a Chinese-language React interface. It has no payment processor.

<details>
<summary>Prepare a local kitchen and customer session</summary>

## Run locally

Use a disposable local database and a recent Node.js release such as Node 22. Start by creating a local environment file.

```sh
npm ci
cp .env.example .env
```

Check that `DATABASE_URL` points to a local SQLite file and set `JWT_SECRET` to a freshly generated random value of at least 32 bytes. Set distinct `SEED_ADMIN_PASSWORD` and `SEED_CUSTOMER_PASSWORD` values for the two demonstration accounts. Then run the following commands from the repository root.

```sh
npx prisma generate
npx prisma migrate dev
npx tsx prisma/seed.ts
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Sign in as `customer` or `admin` with the corresponding seed password. Rerunning the seed skips existing menu items by name and category. It leaves existing account passwords unchanged. Start with a new SQLite file when replacing an older demo setup. Use only synthetic data and keep this setup private.

</details>

<details>
<summary>Test quantities and price handling</summary>

## Check input handling

```sh
node --experimental-strip-types --test tests/order-input.test.mjs
```

The tests use Node 22.6+ and no database. They verify that [order parsing](src/lib/order-input.ts) rejects invalid quantities and ignores client-supplied prices. They do not simulate payment, concurrency or authentication. The cart lives in component state and the [schema](prisma/schema.prisma) uses floating-point prices. The prototype has no payment processor.

</details>
