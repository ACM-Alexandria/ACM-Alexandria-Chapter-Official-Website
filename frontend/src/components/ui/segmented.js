// The look of a two- or three-way switch, shared by the phone's teams switch (buttons) and the events and programs
// switch (links): a rounded track with the current choice filled in.
export const segmentTrack = "grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-ocean-67 p-1 dark:bg-white/5 dark:ring-1 dark:ring-white/10";
export const segment = (active) => `flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461 ${active
  ? "bg-white text-ocean-676 shadow-sm dark:bg-ocean-461 dark:text-ocean-910"
  : "text-slate-600 dark:text-ocean-239"}`;
