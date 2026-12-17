# 点餐系统 · From a menu to a pickup order

This Chinese-language ordering demo lets a customer choose dishes and a kitchen administrator update the same order. It uses the Next.js App Router, React, Tailwind CSS, shadcn/ui and Prisma with SQLite. A JWT session identifies the signed-in user.

## Trace a ¥52 order

1. Add two servings of 扬州炒饭 at ¥22 each and one 柠檬水 at ¥8 from the [seed menu](prisma/seed.ts).
2. Open [the cart](src/app/cart/page.tsx). It should show three items totaling ¥52. The client submits menu IDs, quantities and an optional note.
3. [The orders endpoint](src/app/api/orders/route.ts) checks the request shape and looks up the available dishes and prices in SQLite. Invalid quantities return HTTP 400. A dish withdrawn before checkout returns HTTP 409 and the customer keeps the cart.
4. Open `/admin/orders` in a separate admin session. The customer view at `/orders` polls every five seconds. It can display 已下单, 制作中, 已完成 and 已取餐. Administrators can also edit the menu at `/admin/menu`.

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

## Check input handling

```sh
node --experimental-strip-types --test tests/order-input.test.mjs
```

The tests use Node 22.6+ and no database. They verify that [order parsing](src/lib/order-input.ts) rejects invalid quantities and ignores client-supplied prices. They do not simulate payment, concurrency or authentication. The cart lives in component state and the [schema](prisma/schema.prisma) uses floating-point prices. The prototype has no payment processor.
