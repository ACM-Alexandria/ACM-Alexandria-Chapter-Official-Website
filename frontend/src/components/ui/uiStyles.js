// Class strings for the public site's design (see docs/home-page-redesign/DESIGN.md).
export const muted = "text-slate-600 dark:text-ocean-239";

// Shared sizes for the home page, so every section and card steps up the same way from phone to tablet to desktop.
export const sectionY = "py-9 sm:py-20 lg:py-24";
export const sectionTitle = "text-2xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white";
export const sectionLead = "text-[15px] sm:text-lg";
// Large panels and feature cards: the forms banner, the teams panel, program cards and the radio player.
export const panelRadius = "rounded-[1.25rem] sm:rounded-[2rem]";
export const panelPad = "p-4 sm:p-8 lg:p-10";
export const cardTitle = "text-xl font-semibold tracking-tight sm:text-2xl lg:text-3xl";
export const card = "bg-white ring-1 ring-ocean-106 dark:bg-ocean-871 dark:ring-white/10";
export const skeleton = "animate-pulse bg-ocean-67 dark:bg-ocean-808";
export const eyebrow = "text-sm font-semibold text-ocean-573 dark:text-ocean-316";
export const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-ocean-871";
export const primaryButton = `inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ocean-676 px-5 text-sm font-semibold text-white transition-colors hover:bg-ocean-808 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-ocean-461 dark:text-ocean-910 dark:hover:bg-ocean-316 ${focusRing}`;
export const secondaryButton = `inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-ocean-676 ring-1 ring-ocean-106 transition-colors hover:bg-ocean-31 disabled:cursor-not-allowed disabled:opacity-60 dark:text-ocean-222 dark:ring-white/15 dark:hover:bg-white/5 ${focusRing}`;
export const dangerButton = `inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;
export const fieldLabel = "text-sm font-semibold text-slate-800 dark:text-slate-100";
export const field = "w-full rounded-xl bg-white px-4 text-[15px] text-slate-900 ring-1 ring-ocean-106 transition-shadow placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-ocean-461 disabled:opacity-60 dark:bg-ocean-911 dark:text-slate-100 dark:ring-white/15 dark:placeholder:text-slate-500";
export const errorBox = "flex items-start gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950/40 dark:text-red-200";
