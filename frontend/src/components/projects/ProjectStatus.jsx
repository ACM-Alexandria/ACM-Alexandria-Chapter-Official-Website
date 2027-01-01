import { PROJECT_STATUSES } from "../../constants/projects";

const colors = {
  LIVE: { text: "text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500 dark:bg-emerald-400", onDark: "text-emerald-300" },
  COMING_SOON: { text: "text-ocean-573 dark:text-ocean-316", dot: "bg-ocean-573 dark:bg-ocean-316", onDark: "text-ocean-222" },
  IN_DEVELOPMENT: { text: "text-amber-800 dark:text-amber-300", dot: "bg-amber-500 dark:bg-amber-400", onDark: "text-amber-300" },
};

// Whether a project can be used yet. `onDark` is for the deep blue hero, which is dark in both themes.
const ProjectStatus = ({ status, onDark = false, className = "text-sm" }) => {
  const color = colors[status];
  if (!color) return null;
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 font-semibold ${onDark ? color.onDark : color.text} ${className}`}>
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${onDark ? "bg-current" : color.dot}`} />{PROJECT_STATUSES[status]}
    </span>
  );
};

export default ProjectStatus;
