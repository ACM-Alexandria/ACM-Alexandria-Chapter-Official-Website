import EventRating from "./EventRating";
import { eventDate, isEventPast, placeName } from "../../utils/format";
import { eventPath, programPath } from "../../utils/slug";

// Events and programs as PhoneFeed items. The home page and the list pages name a few fields differently (`time` or
// `eventTime`, `open` or `registrationOpen`), so both are read here.
export const eventItem = (event) => {
  const start = event.eventTime ?? event.time;
  const past = isEventPast({ eventTime: start, endTime: event.endTime });
  const thisYear = start && new Date(start).getFullYear() === new Date().getFullYear();
  return {
    key: event.id,
    to: eventPath(event),
    image: event.imageUrl,
    title: event.name,
    date: start ? eventDate(start) : null,
    meta: [start && !thisYear && new Date(start).getFullYear(), placeName(event.location)].filter(Boolean).join(" · "),
    tag: past ? null : (event.registrationOpen ?? event.open) ? "Registration open" : "Upcoming",
    extra: past && <EventRating eventId={event.id} past />,
  };
};

const programDates = ({ startDate, endDate }) => {
  if (!startDate) return null;
  const start = eventDate(startDate);
  const end = endDate ? eventDate(endDate) : null;
  return end ? `${start.day} ${start.month} to ${end.day} ${end.month}` : `Starts ${start.day} ${start.month}`;
};

export const programItem = (program) => ({
  key: program.id,
  to: programPath(program),
  image: program.imageUrl,
  title: program.name,
  meta: [programDates(program), program.time].filter(Boolean).join(" · ") || "Schedule to be announced",
  tag: (program.registrationOpen ?? program.open) ? "Registration open" : null,
});
