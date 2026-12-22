import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import CountUp from "../../ui/CountUp";
import HeroVideo from "./HeroVideo";
import { heroStats, meetCta, tagline } from "../homeContent";

const button = "flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 text-[clamp(0.8125rem,3.85vw,0.9375rem)] font-semibold transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-316";
const filled = "bg-white text-ocean-676 dark:bg-ocean-461 dark:text-ocean-910";
const outlined = "text-white ring-1 ring-inset ring-white/35 active:bg-white/10";
const rise = (delay) => ({ animation: `hp-rise 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}s both` });

// The phone's hero: the welcome film, shot for a tall screen, runs behind all of it, as on desktop. The chapter's
// name, the tagline and the buttons lie on the film near the thumb, below its subject. The tint only deepens towards
// the text and never closes over the film, so the two read as one picture. Short screens leave the totals out. While an
// exclusive form is open the second button leads to it (`hasForms`).
const PhoneHero = ({ stats, signedIn, hasForms = false }) => {
  const second = hasForms ? { href: "#exclusive-forms", label: "Exclusive opportunities" } : meetCta;
  const totals = heroStats(stats);

  return (
    <section id="top" className="relative flex h-[calc(100svh-3.5rem-env(safe-area-inset-bottom))] max-h-[56rem] min-h-[30rem] flex-col justify-end overflow-hidden bg-ocean-794 text-white dark:bg-ocean-910">
      <HeroVideo tall />
      {/* A little deeper behind the top bar and the text; only the last strip closes, into the lighthouse's sky. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ocean-794/80 to-transparent dark:from-ocean-910/80" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-ocean-794/60 from-55% to-transparent dark:from-ocean-910/50" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ocean-794 from-5% to-transparent dark:from-ocean-910" />

      <div className="relative px-5 pb-5">
        <h1 className="text-[clamp(1.625rem,8.6vw,2.625rem)] font-semibold leading-[1.06] tracking-[-0.03em]" style={rise(0.1)}>
          Association for<br /><span className="whitespace-nowrap text-ocean-222">Computing Machinery</span>
        </h1>
        <p className="mt-3 max-w-[24rem] text-pretty text-[15px] leading-normal text-white" style={rise(0.2)}>{tagline}</p>

        <div className="mt-5 flex gap-2.5" style={rise(0.3)}>
          {!signedIn && <Link to="/register" className={`flex-auto ${button} ${filled}`}>Join us <FiArrowRight className="h-4 w-4 max-[350px]:hidden" aria-hidden="true" /></Link>}
          <a href={second.href} className={signedIn ? `flex-1 ${button} ${filled}` : `flex-auto ${button} ${outlined}`}>{second.label}</a>
        </div>

        {totals.length > 0 && (
          <dl className="mt-5 flex gap-8 [@media(max-height:42rem)]:hidden" style={rise(0.4)}>
            {totals.map((item) => (
              <div key={item.key} className="flex flex-col-reverse justify-end">
                <dt className="whitespace-nowrap text-xs text-white">{item.label}</dt>
                <dd className="text-lg font-semibold leading-tight tabular-nums"><CountUp value={item.value} suffix={item.suffix} /></dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
};

export default PhoneHero;
