import { FiAlertCircle, FiBox } from "react-icons/fi";
import SiteLayout from "../components/Layout/SiteLayout";
import PageHero from "../components/Layout/PageHero";
import ProjectShelf from "../components/projects/ProjectShelf";
import EmptyState from "../components/ui/EmptyState";
import { skeleton } from "../components/ui/uiStyles";
import usePageMeta from "../hooks/usePageMeta";
import useProjects from "../hooks/useProjects";

// Every published project of the chapter. Each opens its own page.
const ProjectsPage = () => {
  usePageMeta("projects");
  const { projects, loading, error } = useProjects();

  return (
    <SiteLayout>
      <PageHero eyebrow="Projects" title="Built by our members" text="Software the chapter designs, builds and runs for students." />
      <div className="mx-auto max-w-[1280px] px-5 pb-12 pt-5 sm:px-8 sm:py-20">
        {loading ? (
          <div className={`h-[420px] rounded-3xl sm:rounded-[2rem] ${skeleton}`} aria-busy="true" />
        ) : error ? (
          <EmptyState icon={FiAlertCircle} tone="error" title="Something went wrong" text="We couldn't load the projects. Please try again later." />
        ) : projects.length === 0 ? (
          <EmptyState icon={FiBox} title="No projects to show yet" text="The projects our members build will appear here." />
        ) : (
          <ProjectShelf projects={projects} level="h2" />
        )}
      </div>
    </SiteLayout>
  );
};

export default ProjectsPage;
