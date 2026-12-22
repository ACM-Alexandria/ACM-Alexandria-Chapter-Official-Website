import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { projectPath } from "../../utils/slug";
import { muted } from "../ui/uiStyles";
import ProjectLogo from "./ProjectLogo";
import ProjectStatus from "./ProjectStatus";

const columns = { 1: "", 2: "sm:grid-cols-2" };

// Projects side by side on one panel, split by thin lines: a big logo, the status, the name and one line of text.
// Each opens the project's page. On phones they are separate cards, one under the other.
const ProjectShelf = ({ projects, level = "h3" }) => {
  const Title = level;
  const single = projects.length === 1;
  return (
    <div className="sm:overflow-hidden sm:rounded-[2rem] sm:bg-white sm:ring-1 sm:ring-ocean-106 dark:sm:bg-ocean-871 dark:sm:ring-white/10">
      {/* Every item draws its own top and left line; the list is pulled out by a pixel so the outer ones are cut off */}
      <ul className={`grid gap-3.5 sm:-ml-px sm:-mt-px sm:gap-0 ${columns[projects.length] ?? "sm:grid-cols-2 md:grid-cols-3"}`}>
        {projects.map((project) => (
          <li key={project.id} className="min-w-0 sm:border-l sm:border-t sm:border-ocean-69 dark:sm:border-white/10">
            <Link
              to={projectPath(project)}
              className={`group flex h-full flex-col p-3 pb-5 max-sm:rounded-3xl max-sm:bg-white max-sm:ring-1 max-sm:ring-ocean-106 max-sm:transition-transform max-sm:active:scale-[0.985] dark:max-sm:bg-ocean-871 dark:max-sm:ring-white/10 sm:p-4 sm:pb-7 lg:p-5 lg:pb-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ocean-461 sm:rounded-[2rem] ${single ? "sm:grid sm:grid-cols-2 sm:gap-6 sm:!pb-4 lg:!pb-5" : ""}`}
            >
              <ProjectLogo
                project={project}
                nameClass="text-2xl lg:text-3xl"
                className="h-[9.5rem] rounded-2xl sm:h-44 sm:rounded-[1.375rem] lg:h-60 [&>img]:transition-transform [&>img]:duration-500 [&>img]:ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[&>img]:scale-[1.05] motion-reduce:[&>img]:!scale-100"
              />
              <span className={`flex flex-1 flex-col px-1.5 pt-4 sm:px-2 sm:pt-6 lg:px-3 lg:pt-7 ${single ? "sm:justify-center sm:!pt-0" : ""}`}>
                <span className="flex items-center justify-between gap-3 sm:flex-col-reverse sm:items-start">
                  <Title className="min-w-0 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl lg:text-3xl dark:text-white">{project.name}</Title>
                  <ProjectStatus status={project.status} className="text-[13px] sm:text-sm" />
                </span>
                <span className={`mt-1.5 text-pretty text-[15px] leading-normal sm:mt-3 sm:leading-relaxed lg:text-[17px] ${muted}`}>{project.tagline}</span>
                <span className={`hidden items-center gap-1.5 pt-6 text-[15px] font-semibold text-ocean-573 sm:inline-flex dark:text-ocean-316 ${single ? "" : "mt-auto"}`}>
                  View project <FiArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:!transform-none" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProjectShelf;
