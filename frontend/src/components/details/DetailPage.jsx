import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { FiAlertCircle, FiArrowLeft } from "react-icons/fi";
import SiteLayout from "../Layout/SiteLayout";
import PageHero from "../Layout/PageHero";
import { usePhone } from "../../hooks/usePhone";
import NightSky from "../ui/NightSky";
import { InfoTile } from "../ui/SidePanel";
import EmptyState from "../ui/EmptyState";
import { card, secondaryButton, skeleton } from "../ui/uiStyles";

const backLink = "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white/10";

// The frame of an event's or a program's own page: the deep blue hero with the name and a link back to the list,
// then the cover and details on the left and the facts and registration on the right.
// On phones the cover comes first, then the name, the facts as one short list, and the details; while `actionPinned`
// is true the action (the register button) stays in a bar at the bottom of the screen, in place of the tabs.
// `facts` are { icon, label, value } and `action` is the registration block.
const DetailPage = (props) => {
  const phone = usePhone();
  return phone ? <PhoneDetail {...props} /> : <WideDetail {...props} />;
};

const PhoneDetail = ({ loading, error, eyebrow, title, image, back, facts = [], action, actionPinned = false, children }) => (
  <SiteLayout phoneTabs={!actionPinned}>
    <div className="relative overflow-hidden bg-ocean-794 px-5 pb-7 pt-14 text-white dark:bg-ocean-910">
      <NightSky />
      <div className="relative">
        <Link to={back.to} className="-ml-1 inline-flex h-12 items-center gap-2 px-1 text-sm font-medium text-ocean-145"><FiArrowLeft className="h-4 w-4" aria-hidden="true" />{back.label}</Link>
        {loading ? <div className="aspect-[16/10] animate-pulse rounded-[1.25rem] bg-white/10" /> : !error && image && (
          <img src={image} alt="" className="aspect-[16/10] w-full rounded-[1.25rem] bg-ocean-808 object-cover ring-1 ring-white/10" />
        )}
        {eyebrow && !loading && !error && <p className="mt-4 text-sm font-medium text-ocean-316">{eyebrow}</p>}
        <h1 className="mt-1 text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.025em] text-balance">{loading ? "Loading…" : error ? "Not found" : title}</h1>
      </div>
    </div>
    <div className="space-y-8 px-5 pb-11 pt-5">
      {loading ? <div className={`h-40 rounded-3xl ${skeleton}`} aria-busy="true" /> : error ? (
        <EmptyState icon={FiAlertCircle} tone="error" title="We couldn't find this page" text={error}>
          <Link to={back.to} className={secondaryButton}>{back.label}</Link>
        </EmptyState>
      ) : (
        <>
          <div className="space-y-4">
            {facts.length > 0 && (
              <dl className={`divide-y divide-ocean-69 rounded-[1.25rem] px-4 dark:divide-white/10 ${card}`}>
                {facts.map(({ icon, label, value }) => {
                  const Icon = icon;
                  return (
                    <div key={label} className="flex items-center gap-3.5 py-3">
                      <Icon className="h-5 w-5 shrink-0 text-ocean-573 dark:text-ocean-316" aria-hidden="true" />
                      <dt className="sr-only">{label}</dt>
                      <dd className="text-[15px] font-medium leading-snug text-slate-900 dark:text-white">{value}</dd>
                    </div>
                  );
                })}
              </dl>
            )}
            {!actionPinned && action}
          </div>
          {children}
        </>
      )}
    </div>
    {actionPinned && action && createPortal(
      <div className="phone-bar hp admin-ui fixed inset-x-0 bottom-0 z-40 border-t border-ocean-106 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md dark:border-white/10 dark:bg-ocean-871/95 [&_button]:h-12">{action}</div>,
      document.body,
    )}
  </SiteLayout>
);

const WideDetail = ({ loading, error, eyebrow, title, lead, image, back, facts = [], action, children }) => (
  <SiteLayout>
    <PageHero eyebrow={eyebrow} title={loading ? "Loading…" : error ? "Not found" : title} text={loading || error ? undefined : lead}>
      <Link to={back.to} className={backLink}><FiArrowLeft className="h-4 w-4" aria-hidden="true" />{back.label}</Link>
    </PageHero>
    <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      {loading ? (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]" aria-busy="true">
          <div className="space-y-6">
            <div className={`aspect-[16/9] rounded-3xl ${skeleton}`} />
            <div className={`h-40 rounded-3xl ${skeleton}`} />
          </div>
          <div className={`h-64 rounded-3xl ${skeleton}`} />
        </div>
      ) : error ? (
        <EmptyState icon={FiAlertCircle} tone="error" title="We couldn't find this page" text={error}>
          <Link to={back.to} className={secondaryButton}>{back.label}</Link>
        </EmptyState>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
          <aside className="space-y-4 lg:sticky lg:top-28 lg:order-last">
            {facts.map(({ icon, label, value }) => <InfoTile key={label} icon={icon} label={label}>{value}</InfoTile>)}
            {action && <div className="pt-2">{action}</div>}
          </aside>
          <div className="min-w-0 space-y-10">
            {image && (
              <div className="overflow-hidden rounded-3xl bg-ocean-67 ring-1 ring-ocean-106 dark:bg-ocean-808 dark:ring-white/10">
                <img src={image} alt={title} className="aspect-[16/9] h-full w-full object-cover" />
              </div>
            )}
            {children}
          </div>
        </div>
      )}
    </div>
  </SiteLayout>
);

// A titled block in the main column.
export const DetailSection = ({ title, children }) => (
  <section>
    <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-white">{title}</h2>
    <div className="mt-3 sm:mt-4">{children}</div>
  </section>
);

export default DetailPage;
