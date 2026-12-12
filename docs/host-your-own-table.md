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

6. Tell the app to use it. Open the table page once with the address on the end:

   ```
   https://salvage-rights-archive.github.io/salvage-rights/battletech/classic/shared-table?server=https://salvage-tables.your-name.workers.dev
   ```

   The browser keeps the choice. Every later visit uses your server. The same works on the war pack table:
   `.../battletech/succession-wars/war-packs/shared-table?server=https://salvage-tables.your-name.workers.dev`.

7. To go back to our server, open the page with `?server=none`.

## Every player must use the same server

A table lives on one server. Send the other players the address with `?server=` on the end, so their page uses your
server too. If one player uses our server and another uses yours, they will not see the same table.

## War packs at a table

The same server keeps the war packs. Open
`/battletech/succession-wars/war-packs/shared-table`, pick a pack, give your name, and press **Start a table**. Send
the five-character code to the other players. Each player joins with the code and takes the next side of the pack.

- A pack seats one player for each side it plays: 2 for the Amaris Civil War, the War of 3039, Operation Serpent,
  the FedCom Civil War or the Jihad; 3 for the Wars of Reaving or the ilClan; 4 for the Fourth Succession War;
  5 for the Reunification War or the First, Second or Third Succession War; 7 for the Clan Invasion; and 11 for
  The Shattered Fortress.
- The free seats can be taken at any time, in any order. A side plays only on its own turn.
- Leave keeps that seat in the browser tab. Type the code again to return to it.
- Only the player who started the table can reset it.
- Nothing extra is needed to host a war pack table. The steps above are the whole setup.

## Let other sites call your server

The server answers only the sites it knows. Add your site's address to `OTHER_APP_ORIGINS` in
`deploy/sites/worker.js` before step 5. Our two sites are already in that list.

## What it costs

- **Free plan:** 100,000 requests a day. One open table asks the server every 2.5 seconds, which is about 34,000
  requests a day for each device. So the free plan holds one or two tables.
- A full war pack table is one device for each player. Eleven players at The Shattered Fortress ask about 374,000
  times a day, so that game needs Workers Paid.
- **Workers Paid:** $5 a month, with 10 million requests a month. Cloudflare takes Google Pay.
- There is no charge for bandwidth.

## The rules the server keeps

- 5,000 tables at most. A full server refuses a new table; it does not delete an old one.
- A table that nobody touches for 14 days is deleted.
- 10 new tables an hour from one address.
- 30 joins in 10 minutes from one address.
- 600 reads a minute of one room. Eleven players use about 264.
- 60 writes a minute to one room.
- A room code is five characters. A seat token is kept only as its SHA-256.

## Your data

The tables are in your own database. This removes them all:

```
npx wrangler@4 d1 delete salvage-tables
```

## With a FreeBuff account

If you publish the app on FreeBuff Sites, the table server comes with it: the same Worker, and a database for the
site. You do not run wrangler. The costs are on your FreeBuff account. `deploy/sites/README.md` has the steps.
