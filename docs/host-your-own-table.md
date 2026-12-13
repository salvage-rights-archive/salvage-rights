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

6. Tell the app to use your server. There are three ways, and any one is enough:

   - **The Table server box.** Open any shared table page (or Settings, or the "Host your own table" page in the app).
     Type your address in the Table server box, for example `https://salvage-tables.your-name.workers.dev`. Choose
     **Test the server** to see it answer, then **Save**. The device keeps the address, and every game's shared table
     uses it. **Use our free server** puts it back.
   - **Your own address.** Your server hands out the app you built in step 4, so you can open the table page there and
     nothing needs setting:

     ```
     https://salvage-tables.your-name.workers.dev/battletech/classic/shared-table
     ```

   - **A link.** Put `?server=` and your address on the end of any shared table page. The device keeps the address.
     `?server=none` puts it back on our free server.

   The address must start with `https://` and have nothing after the host name (no path, no `?`, no user name or
   password). Plain `http://` is allowed only for `localhost` and `127.0.0.1`, to try a server on the same computer.

## Every player must use the same server

A table lives on one server. On a table page, **Copy the join link** (the Classic map board has the same button)
makes a link with the room code and the server on the end: `?code=ABCDE&server=https://...`. A friend who opens it is
set to your server on their device, with nothing to type. If the table is on our free server, the link ends with
`server=none`, so a friend who had named a server of their own is brought back to ours. If one player uses our server
and the other uses yours, they will not see the same table.

A player who has named a server uses that one only. If it does not answer, the page says so and does not move to ours.

## What the browser allows

A published copy of the app (our sites) may connect to any `https://` address for its tables, and to `http://localhost`
and `http://127.0.0.1`, so a server named in the box works there. This is the `connect-src` of the Content Security
Policy in `packages/host/vite/csp-plugin.ts`, and it is set only for a build whose families keep a shared table. It
is wider than the policy was before. Scripts are still limited to the app's own files, and nothing but `https` (and
localhost) is opened, so no web sockets and no plain `http` elsewhere. Only name a server you trust: it sees the room
codes and the names the players type.

## War packs at a table

The same server keeps the war packs. Open
`/battletech/succession-wars/war-packs/shared-table`, pick a pack, give your name, and press **Start a table**. Send
the five-character code to the other players. Each player joins with the code and takes the next side of the pack.
For a table with paper pieces, the Jihad has a printable set at
`/battletech/succession-wars/war-packs/jihad/print`: the 3067 map, the setup, the fronts and the counters for all
seven sides.

- A pack seats one player for each side it plays: 2 for the Amaris Civil War, the War of 3039, Operation Serpent or
  the FedCom Civil War; 3 for the Wars of Reaving or the ilClan; 4 for the Fourth Succession War; 5 for the
  Reunification War or the First, Second or Third Succession War; 7 for the Clan Invasion or the Jihad; and 11 for
  The Shattered Fortress.
- The computer plays every side nobody has taken. A player who joins takes over the next one.
- A side plays only on its own turn. A battle goes on until one side is gone or retreats.
- Leave keeps that seat in the browser tab. Type the code again to return to it.
- Only the player who started the table can reset it.
- Nothing extra is needed to host a war pack table. The steps above are the whole setup.

## Let other sites call your server

The server answers only the sites it knows (`OTHER_APP_ORIGINS` in `deploy/sites/worker.js`). The GitHub Pages copy of
the app is already in the list. If players use the app from any other address, such as the FreeBuff copy or a build of
your own, add that address to `OTHER_APP_ORIGINS` before step 5. A player who opens the app from your server's own
address needs nothing added.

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
