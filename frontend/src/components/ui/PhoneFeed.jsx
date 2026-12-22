import { Link } from "react-router-dom";
import { card, muted } from "./uiStyles";

const pressable = "transition-transform active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461";
const Tag = ({ children }) => <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{children}</span>;

const when = (item) => [item.date && `${item.date.day} ${item.date.month}`, item.meta].filter(Boolean).join(" · ");

// The first item gets its poster in full, with the day it happens on a corner of it. Without a poster
// it is just the text, with the day written out.
const Lead = ({ item, level }) => {
  const Title = level;
  return (
    <Link to={item.to} className={`block overflow-hidden rounded-[1.25rem] ${card} ${pressable}`}>
      {item.image && (
        <span className="relative block aspect-[16/10] overflow-hidden bg-ocean-67 dark:bg-ocean-808">
          <img src={item.image} alt="" className="h-full w-full object-cover" />
          {item.date && (
            <span className="absolute left-3 top-3 flex min-w-12 flex-col items-center rounded-xl bg-white px-2.5 py-1.5 text-ocean-676 shadow-sm">
              <span className="text-lg font-semibold leading-none">{item.date.day}</span>
              <span className="mt-0.5 text-xs font-medium leading-none">{item.date.month}</span>
            </span>
          )}
        </span>
      )}
      <span className="block p-4">
        {item.tag && <span className="mb-2 block"><Tag>{item.tag}</Tag></span>}
        <Title className="text-[17px] font-semibold leading-snug tracking-tight text-slate-900 dark:text-white">{item.title}</Title>
        <span className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm ${muted}`}>{(item.image ? item.meta : when(item)) && <span>{item.image ? item.meta : when(item)}</span>}{item.extra}</span>
      </span>
    </Link>
  );
};

// The rest are one line each: a small poster, the name, and when and where.
const Row = ({ item, level }) => {
  const Title = level;
  return (
    <Link to={item.to} className="flex items-center gap-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461">
      <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-ocean-67 dark:bg-ocean-808">
        {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" loading="lazy" /> : item.date && (
          <span aria-hidden="true" className="flex h-full flex-col items-center justify-center text-ocean-676 dark:text-ocean-222">
            <span className="text-lg font-semibold leading-none">{item.date.day}</span>
            <span className="mt-1 text-xs font-medium leading-none">{item.date.month}</span>
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <Title className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-slate-900 dark:text-white">{item.title}</Title>
        <span className={`mt-0.5 block truncate text-[13px] ${muted}`}>{item.image || !item.date ? when(item) : <><span className="sr-only">{item.date.day} {item.date.month} </span>{item.meta}</>}</span>
        {(item.tag || item.extra) && <span className="mt-1 flex items-center gap-2 empty:hidden">{item.tag && <Tag>{item.tag}</Tag>}{item.extra}</span>}
      </span>
    </Link>
  );
};

// Events or programs on phones: the newest as a poster, the others as short rows under it, so a whole list fits in a
// screen or two. Items are { key, to, image, title, date, meta, tag, extra }. `level` is the heading each title is.
const PhoneFeed = ({ items, level = "h3" }) => {
  const [first, ...rest] = items;
  if (!first) return null;
  return (
    <div>
      <Lead item={first} level={level} />
      {rest.length > 0 && <ul className="mt-2 divide-y divide-ocean-106 dark:divide-white/10">{rest.map((item) => <li key={item.key}><Row item={item} level={level} /></li>)}</ul>}
    </div>
  );
};

export default PhoneFeed;
