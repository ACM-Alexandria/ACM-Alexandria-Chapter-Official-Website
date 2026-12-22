import React from "react";

// Full-width segmented track: one grey track holding equal segments; the selected segment lifts up white.
// Icons plus short labels on phones so the segments always fit; with more than
// three tabs the phone puts each icon above its label, or the labels would be cut to a letter.
// tabs: [{ id, label, shortLabel?, icon }]
const AdminTabs = ({ tabs, active, onChange, ariaLabel = "Sections" }) => (
  <div
    role="tablist"
    aria-label={ariaLabel}
    className="flex w-full gap-1 p-1 rounded-xl bg-ocean-75 dark:bg-ocean-845/70"
  >
    {tabs.map((tab) => {
      const Icon = tab.icon;
      const selected = active === tab.id;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={selected}
          onClick={() => onChange(tab.id)}
          className={`flex-1 min-w-0 h-10 ${tabs.length > 3 ? "max-sm:h-14 max-sm:flex-auto max-sm:flex-col max-sm:gap-1 max-sm:px-0.5 max-sm:text-xs" : "px-2.5"} sm:px-4 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461/50 ${selected
            ? "bg-white dark:bg-ocean-890 text-ocean-637 dark:text-ocean-316 shadow-sm"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"}`}
        >
          {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span className="truncate hidden sm:inline">{tab.label}</span>
          <span className="max-w-full truncate sm:hidden">{tab.shortLabel || tab.label}</span>
        </button>
      );
    })}
  </div>
);

export default AdminTabs;
