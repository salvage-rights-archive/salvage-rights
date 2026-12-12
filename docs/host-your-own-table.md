# Run your own table server

The shared tables need a small server. We run one, and it is free to use. You can run your own instead. Then you pay
for it, and the tables are yours.

## What you need

- A Cloudflare account. It costs nothing to make one.
- Node.js 20 or newer on your computer.
- This repository.

## Steps

1. Sign in to Cloudflare from the terminal:

   ```
   npx wrangler@4 login
   ```

2. Make a database for the tables:

   ```
   npx wrangler@4 d1 create salvage-tables
   ```

   It prints a database id. Copy it.

3. Open `deploy/sites/wrangler.jsonc`. Put the id in `database_id`. Change `name` to a name of your own.

4. Build the app the server hands out:

   ```
   SITE_BASE=/ npm run build:free
   ```

5. Deploy:

   ```
   npx wrangler@4 deploy -c deploy/sites/wrangler.jsonc
   ```

   It prints your address, like `https://salvage-tables.your-name.workers.dev`.

6. Play from your own address. Your server hands out the app you built in step 4, so open the table page there:

   ```
   https://salvage-tables.your-name.workers.dev/battletech/classic/shared-table
   ```

   The app on your address keeps its tables on your server.

## Why not `?server=` on our published sites

The published sites carry a Content Security Policy that lets the page talk only to its own address, the Mordel
import and our table server (`packages/host/vite/csp-plugin.ts`). A copy of the app opened from our sites therefore
cannot reach your server, and `?server=https://...` there does nothing useful. We keep that policy narrow on purpose:
opening it to any address would let an injected script send a player's tables anywhere. The `?server=` setting is for
a build of your own whose policy names your server (add it next to `TABLE_SERVER` in `csp-plugin.ts` before step 4),
and for the development server, which sends no policy. `?server=none` forgets the setting.

## Both players must use the same server

A table lives on one server. Send your friend your own address from step 6, so their page uses your server too. If
one player uses our server and the other uses yours, they will not see the same table.

## Let other sites call your server

The server answers only the sites it knows. If a build of yours on another address calls your server, add that
address to `OTHER_APP_ORIGINS` in `deploy/sites/worker.js` before step 5, and name your server in that build's policy.

## What it costs

- **Free plan:** 100,000 requests a day. One open table asks the server every 2.5 seconds, which is about 34,000
  requests a day for each device. So the free plan holds one or two tables.
- **Workers Paid:** $5 a month, with 10 million requests a month. Cloudflare takes Google Pay.
- There is no charge for bandwidth.

## The rules the server keeps

- 5,000 tables at most. A full server refuses a new table; it does not delete an old one.
- A table that nobody touches for 14 days is deleted.
- 10 new tables an hour from one address.
- 30 joins in 10 minutes from one address.
- 240 reads a minute of one room.
- 60 writes a minute to one room.
- A read or write is checked against its seat before it counts against the room. A code and token that name no seat
  get the same refusal whether the room exists or not, and 30 such refusals in 10 minutes stop that address.
- A room code is five characters. A seat token is kept only as its SHA-256.

## Your data

The tables are in your own database. This removes them all:

```
npx wrangler@4 d1 delete salvage-tables
```

## With a FreeBuff account

If you publish the app on FreeBuff Sites, the table server comes with it: the same Worker, and a database for the
site. You do not run wrangler. The costs are on your FreeBuff account. `deploy/sites/README.md` has the steps.
