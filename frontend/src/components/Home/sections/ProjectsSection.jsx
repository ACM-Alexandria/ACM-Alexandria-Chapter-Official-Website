import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import ProjectShelf from "../../projects/ProjectShelf";
import Reveal from "../../ui/Reveal";
import { muted, primaryButton, sectionLead, sectionTitle, sectionY, skeleton } from "../../ui/uiStyles";

const SHOWN = 3;

// The software the chapter builds, on one shelf. The admin panel sets which projects show and their order.
const ProjectsSection = ({ loading, projects }) => (
  <section id="projects" className={`scroll-mt-20 ${sectionY}`}>
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
      <Reveal className="flex items-end justify-between gap-6">
        <div className="min-w-0 max-w-2xl">
          <h2 className={sectionTitle}><span className="sm:hidden">Projects</span><span className="max-sm:hidden">Built by our members</span></h2>
          <p className={`mt-1 text-pretty sm:mt-4 ${sectionLead} ${muted}`}><span className="sm:hidden">Built by our members</span><span className="max-sm:hidden">Software the chapter designs, builds and runs for students.</span></p>
        </div>
        <Link to="/projects" className={`${primaryButton} shrink-0 max-sm:hidden`}>See all projects <FiArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
        <Link to="/projects" className="-mb-2.5 -mr-2 flex h-11 shrink-0 items-center rounded-xl px-2 text-sm font-medium text-ocean-573 sm:hidden dark:text-ocean-316">See all<span className="sr-only"> projects</span></Link>
      </Reveal>
      <div className="mt-5 sm:mt-11">
        {loading ? <div className={`h-[420px] rounded-3xl sm:rounded-[2rem] ${skeleton}`} /> : <Reveal><ProjectShelf projects={projects.slice(0, SHOWN)} /></Reveal>}
      </div>
    </div>
  </section>
);

export default ProjectsSection;
