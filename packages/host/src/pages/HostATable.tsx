import { Link } from "react-router";
import {
  CREATE_LIMIT,
  CommunityButtons,
  ExternalLink,
  FREEBUFF_DOC_URL,
  HOSTING_DOC_URL,
  MAX_TABLES,
  SERVER_SOURCE_URL,
  TABLE_TTL_MS,
  TableServerBox,
  communityLink,
} from "@salvage-rights/shared";

/**
 * "Host your own table": what the table server is, where it can run, the steps, and how a player points their game at it.
 * The steps follow docs/host-your-own-table.md, which holds the full detail; if that file changes, change the commands here.
 */

/** The days a table is kept without a move, from the same number the server uses. */
const TABLE_DAYS = Math.round(TABLE_TTL_MS / (24 * 60 * 60 * 1000));

/** An address as the player would type it. Used in the examples below. */
const EXAMPLE_SERVER = "https://salvage-tables.your-name.workers.dev";

/**
 * How a player names a server of their own: the Table server box (here, in Settings and on every shared table page), or
 * `?server=` on a link (see `applyServerParam` in packages/shared/src/table-server.ts). One place for the wording that may change.
 */
const SERVER_PARAM = {
  // What to remember about naming a server. The sites we publish let the table page reach any secure address; the server must
  // also allow the site the page comes from. Adjust this when either changes.
  caveat:
    "Only name a server you trust: it sees the room codes and the names the players type. The sites we publish let the table page connect to any secure (https) address, so this works from them. The server must also allow the site the page comes from: the GitHub Pages copy is already allowed, and any other site goes in OTHER_APP_ORIGINS in the server file before you deploy.",
} as const;

function Code({ children }: { children: string }) {
  return (
    <pre className="sr-code" tabIndex={0}>
      <code>{children}</code>
    </pre>
  );
}

export function HostATable() {
  return (
    <div className="sr-page sr-host">
      <p>
        <Link className="sr-action" to="/about">
          Back to About
        </Link>
      </p>
      <h1>Host your own table</h1>
      <p>
        A shared table lets two players use the same game from two devices. A small program called a table server keeps the
        table between them. We run one for everyone, but it is very small. You can run one of your own, wherever you like,
        and this page shows how.
      </p>

      <section aria-labelledby="host-what">
        <h2 id="host-what">What the table server is</h2>
        <p>
          It keeps each table: a five-character room code, the two seats and the game so far. It does not run the rules. Each
          player&rsquo;s device does that, so the server only has to keep the table and refuse a move made on an out-of-date
          copy. It has no accounts and asks for no personal details. A table nobody touches for {TABLE_DAYS} days is deleted.
        </p>
        <p>
          The server is one short file, <ExternalLink href={SERVER_SOURCE_URL}>deploy/sites/worker.js</ExternalLink>,
          written for Cloudflare Workers with a small database.
        </p>
      </section>

      <section aria-labelledby="host-free">
        <h2 id="host-free">Our free server is extremely limited</h2>
        <p>
          We set up a free server with the FreeBuff sites. It is shared by everyone, so it can be slow, full or switched
          off, and it holds only so many tables ({MAX_TABLES.toLocaleString("en")}) and lets one address start only {CREATE_LIMIT} new
          tables an hour. It is fine to
          try a game. For regular play, a server of your own is better: the tables are yours, and the limits are your
          host&rsquo;s, not ours.
        </p>
      </section>

      <section aria-labelledby="host-where">
        <h2 id="host-where">Where you can host it</h2>
        <ul>
          <li>
            <strong>Cloudflare Workers.</strong> This is what we use, and what the steps below follow. A free Cloudflare
            account is enough for a table or two at a time. One device that leaves a table open all day asks the server about
            34,000 times, and the free plan allows 100,000 requests a day.
          </li>
          <li>
            <strong>FreeBuff Sites.</strong> If you publish the app there, the same file comes with it and you do not run
            anything yourself. <ExternalLink href={FREEBUFF_DOC_URL}>The publishing notes</ExternalLink> have the steps.
          </li>
          <li>
            <strong>Your own computer.</strong> Good for trying it out. Wrangler, Cloudflare&rsquo;s tool, can run the server
            on your machine at an address that starts with <code>http://localhost</code>. Only that machine can use it,
            unless you put it behind a secure (<code>https</code>) address of your own.
          </li>
          <li>
            <strong>Somewhere else.</strong> The server asks its host for two things: a place to run a Workers-style
            module, and a SQLite-style database (called <code>DB</code>). If it also hands out the app&rsquo;s files, it asks for a
            third thing, called <code>ASSETS</code>. We have tried only Cloudflare Workers and FreeBuff Sites. Another host
            would need a developer to connect those. If you do that, please tell us.
          </li>
        </ul>
        <p>
          The app itself is only files, so it can live on any web host. Only the table server needs more than that.
        </p>
      </section>

      <section aria-labelledby="host-steps">
        <h2 id="host-steps">Steps for Cloudflare Workers</h2>
        <p>You need a free Cloudflare account, Node.js 20 or newer, and a copy of the Salvage Rights repository.</p>
        <ol>
          <li>
            Sign in to Cloudflare from a terminal opened in the repository:
            <Code>npx wrangler@4 login</Code>
          </li>
          <li>
            Make a database for the tables. It prints a database id; copy it:
            <Code>npx wrangler@4 d1 create salvage-tables</Code>
          </li>
          <li>
            Open <code>deploy/sites/wrangler.jsonc</code>. Put the id in <code>database_id</code> and change{" "}
            <code>name</code> to a name of your own.
          </li>
          <li>
            Build the app that the server hands out:
            <Code>SITE_BASE=/ npm run build:free</Code>
            <span className="sr-host__hint">
              On Windows, use Git Bash, or set <code>SITE_BASE</code> to <code>/</code> in your terminal first.
            </span>
          </li>
          <li>
            Deploy. It prints your address, like <code>{EXAMPLE_SERVER}</code>:
            <Code>npx wrangler@4 deploy -c deploy/sites/wrangler.jsonc</Code>
          </li>
        </ol>
        <p>
          <ExternalLink href={HOSTING_DOC_URL}>The full instructions</ExternalLink> have every limit the server keeps, what
          it costs and how to delete it all.
        </p>
      </section>

      <section aria-labelledby="host-point">
        <h2 id="host-point">Point your game at your server</h2>
        <p>
          Both players must use the same server, because a table lives on one server only. Type your server&rsquo;s address in
          the box below, choose Test the server to see it answer, then choose Save. The same box is in Settings and where you
          start or join a shared table, and every game uses what it holds.
        </p>
        <TableServerBox />
        <p>Two other ways need no typing:</p>
        <ol>
          <li>
            <strong>Open your server&rsquo;s own address.</strong> Your server hands out the app as well, so{" "}
            <code>{EXAMPLE_SERVER}</code> is a full copy of the game that already uses it. Send that address to the other
            player. There is nothing to set.
          </li>
          <li>
            <strong>Send a join link.</strong> On a table, choose Copy the join link. It ends with <code>?server=</code> and
            your address, so a friend who opens it is set to the same server without typing. You can add it to any shared
            table page yourself:
            <Code>{`.../shared-table?server=${EXAMPLE_SERVER}`}</Code>
            A link that ends with <code>?server=none</code> puts a friend back on our free server.
          </li>
        </ol>
        <p>
          The address must start with <code>https://</code> and have nothing after the host name. Only{" "}
          <code>http://localhost</code> may be plain <code>http</code>.
        </p>
        <p className="sr-host__hint">{SERVER_PARAM.caveat}</p>
      </section>

      <section aria-labelledby="host-community">
        <h2 id="host-community">Host a server for the community</h2>
        <p>
          If you would like to host a server for the community, it would be appreciated. Contact the team on GitHub
          Discussions and tell us what you can offer. You need a free GitHub account to post.
        </p>
        <CommunityButtons links={[communityLink("host"), communityLink("comment")]} />
      </section>
    </div>
  );
}
