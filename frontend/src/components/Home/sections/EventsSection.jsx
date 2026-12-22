import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import SectionIntro from "./SectionIntro";
import Reveal from "../../ui/Reveal";
import EventRating from "../../ui/EventRating";
import { useScrollFrame, clamp01, prefersReducedMotion } from "../../../hooks/useScrollFrame";
import { card, muted, sectionY, skeleton } from "../../ui/uiStyles";
import { eventDate, placeName, summary } from "../../../utils/format";
import { eventPath } from "../../../utils/slug";

const SHOWN = 5;

// The latest events on a date rail: big dates down the side, a line that the beam fills as you scroll past, and a
// card per event. Each dot lights up as the beam reaches it. A card opens the event's details. On phones
// the date is beside each card already, so an event with no poster is just its text.
const EventsSection = ({ loading, events, count }) => {
  const railRef = useRef(null);
  const [now] = useState(() => Date.now());
  // 0 when the rail's top is at 60% of the screen height, 1 once its bottom gets there.
  const onFrame = useCallback(() => {
    const node = railRef.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    const progress = prefersReducedMotion() ? 1 : clamp01((window.innerHeight * 0.6 - box.top) / box.height);
    node.style.setProperty("--rail", progress.toFixed(4));
  }, []);
  useScrollFrame(onFrame);

  const shown = events.slice(0, SHOWN);

  return (
    <section id="events" className={`scroll-mt-20 bg-white dark:bg-ocean-871 ${sectionY}`}>
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-5 px-5 sm:gap-12 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <SectionIntro icon={FiCalendar} label="Events" count={count} countLabel={count === 1 ? "event this year" : "events this year"} text="Workshops, talks, and competitions open to every student." to="/events" cta={`See all ${count} events`} />
        </div>

        {loading ? (
          <div className="flex flex-col gap-4">
            {[0, 1, 2, 3].map((i) => <div key={i} className={`h-24 rounded-[1.25rem] sm:h-32 sm:rounded-3xl ${skeleton}`} />)}
          </div>
        ) : (
          <ol ref={railRef} style={{ "--rail": 0 }} className="relative flex flex-col gap-3 sm:gap-5">
            <span aria-hidden="true" className="absolute bottom-10 left-[53px] top-10 w-0.5 rounded-full bg-ocean-106 sm:left-[87px] dark:bg-white/10">
              <span className="block h-full w-full origin-top rounded-full bg-ocean-461" style={{ transform: "scaleY(var(--rail))" }} />
            </span>
            {shown.map((event, i) => {
              const date = eventDate(event.time);
              const upcoming = new Date(event.time).getTime() > now;
              // Over once its end (or its start, with no end) has passed: no "Registration open", a rating instead.
              const past = new Date(event.endTime || event.time).getTime() < now;
              // Where this dot sits along the rail, so it lights once --rail passes it.
              const at = shown.length > 1 ? i / (shown.length - 1) : 0;
              return (
                <Reveal as="li" key={event.id} delay={i * 70} className="grid grid-cols-[42px_24px_minmax(0,1fr)] items-center sm:grid-cols-[72px_32px_minmax(0,1fr)]">
                  <div className="text-center leading-none">
                    <p className="text-2xl font-semibold tracking-tight text-ocean-676 sm:text-4xl dark:text-white">{date.day}</p>
                    <p className={`mt-1 text-xs font-medium leading-tight sm:mt-1.5 sm:text-sm sm:leading-none ${muted}`}>{date.month} <span className="max-sm:block">{new Date(event.time).getFullYear()}</span></p>
                  </div>
                  <span aria-hidden="true" className="relative mx-auto h-3 w-3 rounded-full bg-ocean-106 dark:bg-white/15">
                    <span className="absolute inset-0 rounded-full bg-ocean-461 ring-4 ring-ocean-461/20" style={{ opacity: `clamp(0, calc((var(--rail) - ${(at * 0.92).toFixed(3)}) * 25), 1)` }} />
                  </span>
                  <Link
                    to={eventPath(event)}
                    className={`group flex min-h-24 w-full items-center gap-3 rounded-[1.25rem] p-2.5 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461 sm:h-32 sm:gap-4 sm:rounded-3xl sm:p-4 ${card}`}
                  >
                    <span className={`h-19 w-19 shrink-0 overflow-hidden rounded-xl bg-ocean-67 sm:h-full sm:w-36 sm:rounded-2xl dark:bg-ocean-808 ${event.imageUrl ? "" : "max-sm:hidden"}`}>
                      {event.imageUrl && <img src={event.imageUrl} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" loading="lazy" />}
                    </span>
                    <span className={`min-w-0 flex-1 ${event.imageUrl ? "" : "max-sm:pl-1.5"}`}>
                      <span className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-slate-900 sm:text-lg dark:text-white">{event.name}</span>
                      {event.description && <span className={`mt-1 line-clamp-1 hidden text-sm sm:block ${muted}`}>{summary(event.description, 120)}</span>}
                      <span className="mt-1.5 flex min-w-0 items-center gap-x-3 gap-y-1 text-[13px] max-sm:flex-wrap sm:mt-2 sm:text-sm">
                        {event.open && !past && <span className="shrink-0 rounded-full bg-ocean-67 px-2.5 py-0.5 text-xs font-semibold text-ocean-676 dark:bg-ocean-808 dark:text-ocean-222">Registration open</span>}
                        {!event.open && upcoming && <span className="shrink-0 rounded-full bg-ocean-67 px-2.5 py-0.5 text-xs font-semibold text-ocean-676 dark:bg-ocean-808 dark:text-ocean-222">Upcoming</span>}
                        <EventRating eventId={event.id} past={past} />
                        {event.location && <span className={`flex min-w-0 items-center gap-1 font-medium ${muted}`}><FiMapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{placeName(event.location)}</span></span>}
                      </span>
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
};

export default EventsSection;
