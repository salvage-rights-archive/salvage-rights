import { Link } from "react-router";
import { ExternalLink, RIGHTS_REQUEST_URL, TABLE_TTL_MS } from "@salvage-rights/shared";

/**
 * "Names, privacy and copyright": what we keep from old fan sites, what their people can ask us to change, and, in plain words, what
 * the European privacy law and copyright law do and do not give them. Every statement of law here was checked against the text it is
 * linked to in SOURCES (19 December 2026). If one changes, change the words and the source together.
 */
const TABLE_DAYS = Math.round(TABLE_TTL_MS / (24 * 60 * 60 * 1000));
const gdpr = (article: number): string => `https://gdpr-info.eu/art-${String(article)}-gdpr/`;
const usc = (section: string): string => `https://www.law.cornell.edu/uscode/text/17/${section}`;

const SOURCES: readonly { readonly label: string; readonly href: string; readonly says: string }[] = [
  { label: "GDPR, Article 4", href: gdpr(4), says: "what personal data is" },
  { label: "GDPR, Article 12", href: gdpr(12), says: "one month to answer, and when proof of identity may be asked for" },
  { label: "GDPR, Article 17", href: gdpr(17), says: "the right to erasure, and where it stops" },
  { label: "GDPR, Article 21", href: gdpr(21), says: "the right to object" },
  { label: "GDPR, Article 85", href: gdpr(85), says: "privacy and freedom of expression" },
  { label: "GDPR, Article 89", href: gdpr(89), says: "archives and historical research, and their safeguards" },
  { label: "GDPR, Recital 26", href: "https://gdpr-info.eu/recitals/no-26/", says: "pseudonyms and anonymous information" },
  {
    label: "European Data Protection Board",
    href: "https://www.edpb.europa.eu/sme-data-protection-guide/respect-individuals-rights_en",
    says: "a plain guide to these rights",
  },
  { label: "17 U.S.C. 102", href: usc("102"), says: "what copyright protects, and that ideas, systems and methods are outside it" },
  { label: "17 U.S.C. 103", href: usc("103"), says: "works based on other works" },
  { label: "17 U.S.C. 107", href: usc("107"), says: "fair use" },
  { label: "17 U.S.C. 512", href: usc("512"), says: "takedown notices" },
  {
    label: "U.S. Copyright Office, Circular 33",
    href: "https://www.copyright.gov/circs/circ33.pdf",
    says: "works copyright does not protect: names, titles, systems, plain lists",
  },
  {
    label: "Compendium of U.S. Copyright Office Practices, section 910",
    href: "https://www.copyright.gov/comp3/chap900/ch900-visual-art.pdf",
    says: "games: what can and cannot be protected",
  },
  { label: "TRIPS Agreement, Article 9", href: "https://www.wto.org/english/docs_e/legal_e/27-trips_04_e.htm", says: "the same rule between countries" },
];

export function Rights() {
  return (
    <div className="sr-page sr-host">
      <p>
        <Link className="sr-action" to="/about">
          Back to About
        </Link>
      </p>
      <h1>Names, privacy and copyright</h1>
      <p>
        Some of what is here comes from old fan sites, many of them gone for years. This page says what we keep, what we will
        change if you ask, and what privacy law and copyright law really cover.
      </p>
      <p>
        <strong>We are hobbyists, not lawyers.</strong> This is general information as we understand it, not legal advice. The law
        differs from country to country. If something important depends on it, ask a lawyer where you live.
      </p>

      <section aria-labelledby="rights-owners">
        <h2 id="rights-owners">Was one of these bays or armories yours?</h2>
        <p>
          Thank you. Your work is why we did this. You do not need a lawyer or a legal form to ask us for any of these:
        </p>
        <ul>
          <li>
            <strong>Hide your name.</strong> We will take your username or initials off your work and show &ldquo;Anonymous
            user&rdquo; or something like it.
          </li>
          <li>
            <strong>Put your name back.</strong> If we shortened your name and you want the credit, we will print it as you like.
          </li>
          <li>
            <strong>Replace your words.</strong> If we show text you wrote and you do not want it here, we will take it down and
            describe the design in our own words.
          </li>
          <li>
            <strong>Take down your picture.</strong> If you made a picture we show, we will remove it.
          </li>
          <li>
            <strong>Fix a mistake.</strong> A wrong credit, date or number is a mistake we want to know about.
          </li>
        </ul>
        <p>
          <ExternalLink href={RIGHTS_REQUEST_URL} className="sr-button">
            Ask us on GitHub
          </ExternalLink>
        </p>
        <p>
          Requests go through our form on GitHub, for which you need a free GitHub account. <strong>The form is public.</strong> Do not write your real name, e-mail address or any document in it. The address of the
          page here and what you want changed are enough to start. If we have to check that the work is yours, we will find a private way to do
          it, and ask for no more than we need. We aim to answer within a month.
        </p>
      </section>

      <section aria-labelledby="rights-names">
        <h2 id="rights-names">How we show names</h2>
        <p>
          The old Solaris7 site printed whatever its players typed as their name. Where that looks like a person&rsquo;s full name, we
          show initials: &ldquo;User J.B.&rdquo; A number after it tells two people with the same initials apart. Made-up handles stay as
          they were, because they are the credit their owners chose. Some of the full names were surely characters in the game. We
          could not tell, so we shortened those too. People who publish with us, or whose work carries a signed credit, are named as they
          signed. An armory&rsquo;s title stays as its owner wrote it, even with a surname in it, unless the owner asks us to change it.
        </p>
        <p>
          We leave out e-mail addresses, postal addresses and phone numbers when we find them. If you see one we missed, please tell
          us.
        </p>
        <p>
          We link to the Internet Archive&rsquo;s copies of the old pages, and those still show what the site printed. We do not run the
          Archive and cannot change it. You can ask the Archive itself.
        </p>
      </section>

      <section aria-labelledby="rights-gdpr">
        <h2 id="rights-gdpr">What the GDPR does</h2>
        <p>
          The General Data Protection Regulation is the European Union&rsquo;s privacy law. The United Kingdom has its own version, and
          other countries have laws like it. It protects <strong>personal data</strong>: information about a living person who can be
          identified. A name counts. A username can count too, if it leads back to a real person.
        </p>
        <p>
          Its Article 17, the &ldquo;right to be forgotten&rdquo;, lets a person ask for their personal data to be erased in certain cases,
          for example when it is no longer needed, when it was used unlawfully, or when they object and nothing weightier stands against
          the objection. It is a real right. We take every such request seriously, wherever you live.
        </p>
        <h3>What it does not do</h3>
        <ul>
          <li>
            <strong>It is not a right to erase everything you ever posted.</strong> It is about information that identifies you. Tonnage,
            armor and a list of weapons say nothing about who you are. Once your name is off a design, what is left is normally not
            personal data.
          </li>
          <li>
            <strong>It has limits written into it.</strong> Article 17 does not apply where keeping the data is necessary for freedom of
            expression and information, for legal claims, or, with safeguards, for archives in the public interest and
            historical research. Those limits have conditions, and we do not treat them as a free pass: hiding a name costs us little, so we
            will simply do it.
          </li>
          <li>
            <strong>It does not decide who owns a text.</strong> That is copyright, below. A privacy request and a copyright request are
            different things, and you can make either or both.
          </li>
          <li>
            <strong>It does not let one person speak for another.</strong> You can ask about yourself. We may have to check that you are
            the person concerned.
          </li>
        </ul>
        <p>
          The other side of it: if a text itself gives you away, for example because it tells your own story, then removing the name is
          not enough. Tell us, and we will take out that part or write it again.
        </p>
      </section>

      <section aria-labelledby="rights-copyright">
        <h2 id="rights-copyright">What copyright covers</h2>
        <p>
          Copyright protects <strong>the way something is expressed</strong>: the words of a story, a drawing, a photograph, the layout
          of a page with enough creative choice in it. It begins by itself the moment the work is written down. Nobody has to register
          it or print a &copy;.
        </p>
        <ul>
          <li>
            <strong>Posting something online does not give it away.</strong> A design history on a site that closed in 2005 still belongs to
            whoever wrote it.
          </li>
          <li>
            <strong>Giving credit is not the same as having permission.</strong> We always give credit, but we do not claim that it settles
            the matter.
          </li>
          <li>
            <strong>Some use needs no permission.</strong> In the United States this is called fair use, and other countries have
            exceptions of their own. Courts weigh each case: the purpose, the kind of work, how much was used, and the effect on its value.
            Free and non-commercial helps, but it is not a pass.
          </li>
          <li>
            <strong>Fan work stands on someone else&rsquo;s ground.</strong> A fan can own the new things they added, never the game or
            setting they built on. That goes for our own work as well.
          </li>
        </ul>
        <h3>What copyright does not cover</h3>
        <p>
          Copyright does not protect ideas, systems, procedures or methods. The U.S. Copyright Office says it directly for games: the
          ideas behind a game and the methods of playing and scoring it cannot be protected, &ldquo;regardless of how unique, clever, or fun
          they may be&rdquo;. An agreement between nearly all trading nations draws the same line. So:
        </p>
        <div className="sr-table-scroll" role="region" aria-label="What can be withdrawn" tabIndex={0}>
          <table className="sr-table">
            <thead>
              <tr>
                <th scope="col">You can ask us to take down</th>
                <th scope="col">Nobody can take back</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>The story and description you wrote for a design</td>
                <td>That a 55-ton design has a certain speed, armor and set of weapons</td>
              </tr>
              <tr>
                <td>The wording you used to explain a house rule</td>
                <td>How the rule works, told in our own words</td>
              </tr>
              <tr>
                <td>Your drawing or photograph</td>
                <td>The idea of a machine of that kind, drawn anew by someone else</td>
              </tr>
              <tr>
                <td>Your name next to the design</td>
                <td>The name of the design: names and short phrases have no copyright, though a trademark can protect some</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The line is not always sharp. A long, creative selection of material can have some protection even when its single facts
          have none. Patents and trademarks are separate laws with their own rules. Where we are in doubt, we write it again in our own words.
        </p>
      </section>

      <section aria-labelledby="rights-request">
        <h2 id="rights-request">What happens when you ask</h2>
        <ol>
          <li>You fill in the form on GitHub: the address of the page here, and what you want changed.</li>
          <li>If it is your name, we take it off. We do not ask for a reason.</li>
          <li>
            If it is your text or picture, we take it down or write our own text in its place. The design itself, its numbers and how its
            rules work stay.
          </li>
          <li>If we cannot do something, we tell you why.</li>
        </ol>
        <p>
          Some copies are out of our reach: the Internet Archive&rsquo;s, copies other people made, and offline copies of this site
          until they next update. The public history of our files can also hold an older version. If that matters in your case, say so, and
          we will see what can be done.
        </p>
        <p>
          A formal takedown notice under United States law is a serious document: it carries your contact details and a statement made
          under penalty of perjury, and a person who knowingly lies in one can owe damages. You are free to use one. A friendly message
          gets you the same result here, sooner.
        </p>
      </section>

      <section aria-labelledby="rights-device">
        <h2 id="rights-device">What this site keeps about you</h2>
        <p>
          No accounts, no advertising and no tracking by us. Your saved units and settings stay in your own browser, and you can delete
          them there. The companies that host the site can see your internet address when you open a page, as any web host can.
          A shared online table sends the table server the names you type and the game in play, and the server uses a scrambled form of your
          internet address to limit how many tables one person opens. A table nobody uses is deleted after {TABLE_DAYS} days. If you import from
          another site such as Mordel, your request and your own key go to that site.
        </p>
      </section>

      <section aria-labelledby="rights-sources">
        <h2 id="rights-sources">Read it for yourself</h2>
        <ul>
          {SOURCES.map((source) => (
            <li key={source.href}>
              <ExternalLink href={source.href}>{source.label}</ExternalLink>: {source.says}.
            </li>
          ))}
        </ul>
        <p>Last checked on 19 December 2026.</p>
      </section>
    </div>
  );
}
