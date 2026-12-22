import { Link } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import SiteLayout from "../components/Layout/SiteLayout";
import PageHero from "../components/Layout/PageHero";
import { contactEmail as fallbackEmail } from "../components/Home/homeContent";
import { muted, primaryButton } from "../components/ui/uiStyles";
import usePageMeta from "../hooks/usePageMeta";
import { getEnv } from "../utils/env";

// Change this date with every change to the text, and keep the text true to what the site does: a new form field,
// outside service or place that shows people's details belongs here too.
const UPDATED = "22 December 2026";

const link = "font-semibold text-ocean-676 underline decoration-ocean-316 underline-offset-4 hover:decoration-current dark:text-ocean-316";
const strong = "font-semibold text-slate-900 dark:text-white";

const collected = [
  ["Your account", "Your email address and password. We store the password only in scrambled (hashed) form, so nobody can read it. If you sign in with Google, we receive your name and email address from Google, never your Google password."],
  ["Your profile", "The details you add: name, phone number, department, batch, whether you study at the Faculty of Engineering, photo and LinkedIn link."],
  ["Your activity", "The events, programs, clubs, committees and forms you apply to, the answers you give, and, for members, points and badges."],
  ["What you send us", "Event reviews, feature ideas, bug reports with any screenshots, and suggestions or complaints. If you send a suggestion or complaint anonymously, we don't save who sent it."],
  ["Newsletter choices", "Which news and announcements you asked to receive."],
];

const services = [
  ["Google Sheets and Drive", "Organizers keep lists of registrations and members there, including contact details and form answers."],
  ["Google Sign-In", "Lets you sign in with your Google account, if you choose to."],
  ["Gmail", "Sends our emails: confirmations, password resets and news."],
  ["Cloudinary", "Stores uploaded pictures, such as profile photos and screenshots."],
  ["Rapid Email Verifier", "When you sign up with an email and password, we send it your email address to check that the address exists."],
  ["Google Fonts", "Delivers the site's fonts, so Google sees your IP address when a page loads."],
];

const Section = ({ id, title, children }) => (
  <section aria-labelledby={id}>
    <h2 id={id} className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl dark:text-white">{title}</h2>
    <div className={`mt-3 space-y-3 leading-relaxed text-pretty ${muted}`}>{children}</div>
  </section>
);

const Details = ({ items }) => (
  <dl className="divide-y divide-ocean-106 border-y border-ocean-106 dark:divide-white/10 dark:border-white/10">
    {items.map(([term, text]) => (
      <div key={term} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
        <dt className={strong}>{term}</dt>
        <dd>{text}</dd>
      </div>
    ))}
  </dl>
);

// What the site stores about people, who sees it, and how to have it corrected or deleted.
const PrivacyPage = () => {
  usePageMeta("privacy");
  const email = getEnv("VITE_CONTACT_EMAIL") || fallbackEmail;

  return (
    <SiteLayout>
      <PageHero eyebrow="Privacy" title="How we handle your data" text="What the Alexandria University ACM Student Chapter keeps about you, why, and how to change or delete it." />
      <div className="mx-auto max-w-3xl space-y-10 px-5 pb-14 pt-9 sm:space-y-14 sm:px-8 sm:py-20">
        <p className={`text-sm ${muted}`}>Last updated {UPDATED}</p>

        <Section id="privacy-short" title="In short">
          <p>We keep what we need to run the chapter: your account, your profile, and what you sign up for. We don't sell your data, show ads or use advertising or tracking cookies. You can browse the site without an account.</p>
        </Section>

        <Section id="privacy-collect" title="What we keep">
          <Details items={collected} />
        </Section>

        <Section id="privacy-use" title="Why we keep it">
          <p>To run your account, handle registrations and applications, contact you about what you joined, send news you asked for, award points and badges, and plan better events. We also count totals, such as how many people registered, and show some of them on the home page.</p>
        </Section>

        <Section id="privacy-see" title="Who can see it">
          <p><strong className={strong}>Everyone:</strong> if you serve or served on a board, your name, role, photo and LinkedIn link. If you earn a badge, its page shows your name, photo and committee, and is open to anyone who has the link. Published event reviews appear without your name.</p>
          <p><strong className={strong}>Chapter organizers:</strong> board members with admin access, and the HR committee where its work needs it, can see profiles, registrations and form answers.</p>
          <p><strong className={strong}>Nobody else:</strong> we don't show your email address or phone number publicly on this site.</p>
        </Section>

        <Section id="privacy-services" title="Services we rely on">
          <p>These companies handle some data for us, each under its own privacy policy.</p>
          <Details items={services} />
          <p>Radio episodes and social links open other sites, which have their own policies.</p>
        </Section>

        <Section id="privacy-browser" title="What stays in your browser">
          <p>The site saves your light or dark mode choice and, once you sign in, an encrypted key that keeps you signed in. Signing out removes that key. Google's sign-in script, which loads with the site, may set Google's own cookies.</p>
        </Section>

        <Section id="privacy-choices" title="Your choices">
          <ul className="list-disc space-y-2 pl-5">
            <li>Change your details at any time on <Link to="/profile" className={link}>your profile</Link>.</li>
            <li>Unsubscribe from the newsletter at the bottom of any page while signed in.</li>
            <li>Email us to get a copy of your data, correct it, or delete your account. We keep your data until you ask us to delete it.</li>
          </ul>
        </Section>

        <Section id="privacy-contact" title="Questions">
          <p>Write to us about anything on this page. If we change how we handle data, we'll update this page and the date at the top.</p>
          <a href={`mailto:${email}`} className={`${primaryButton} !mt-5 max-w-full`}><FiMail className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="truncate">{email}</span></a>
        </Section>
      </div>
    </SiteLayout>
  );
};

export default PrivacyPage;
