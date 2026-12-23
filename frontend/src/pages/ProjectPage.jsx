import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FiAlertCircle, FiArrowLeft, FiLinkedin } from "react-icons/fi";
import SiteLayout from "../components/Layout/SiteLayout";
import HeroBackdrop from "../components/Layout/HeroBackdrop";
import ProjectLogo from "../components/projects/ProjectLogo";
import ProjectScreenshots from "../components/projects/ProjectScreenshots";
import ProjectStatus from "../components/projects/ProjectStatus";
import Avatar from "../components/ui/Avatar";
import EmptyState from "../components/ui/EmptyState";
import { card, muted, secondaryButton, skeleton } from "../components/ui/uiStyles";
import { PROJECT_LINK_TYPES } from "../constants/projects";
import useDetails from "../hooks/useDetails";
import usePageMeta from "../hooks/usePageMeta";
import useProjects from "../hooks/useProjects";
import useStructuredData from "../hooks/useStructuredData";
import { organizationRef, siteUrl } from "../seo/pageMeta";
import { fetchProjectById } from "../services/projectsService";
import { summary } from "../utils/format";
import { idFromSlug, projectPath } from "../utils/slug";

const notFound = "This project doesn't exist or was removed.";
const heading = "text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl dark:text-white";
const sideHeading = "text-xl font-semibold tracking-tight text-slate-900 dark:text-white";
const chip = "rounded-xl bg-ocean-67 px-3.5 py-2 text-sm font-semibold text-ocean-676 dark:bg-ocean-808 dark:text-ocean-222";

// schema.org SoftwareApplication, so search engines know the project is an app the chapter made.
const appSchema = (project, url) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: project.name,
  description: summary(project.description || project.tagline, 300),
  url,
  image: project.logoUrl || undefined,
  screenshot: project.screenshots.length > 0 ? project.screenshots : undefined,
  sameAs: project.links.length > 0 ? project.links.map((link) => link.url) : undefined,
  creator: organizationRef,
});

// The project's links as buttons. The first is the main one; on phones it takes the full width and the rest share
// the line under it.
const ProjectLinks = ({ links }) => (
  <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:gap-3">
    {links.map(({ type, url }, i) => {
      const { action, icon: Icon } = PROJECT_LINK_TYPES[type];
      const wide = i === 0 || (links.length === 2 && i === 1);
      return (
        <li key={url} className={wide ? "max-sm:col-span-2" : ""}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex h-12 items-center justify-center gap-2.5 rounded-xl px-5 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-222 focus-visible:ring-offset-2 focus-visible:ring-offset-ocean-794 ${i === 0 ? "bg-white text-ocean-676 hover:bg-ocean-67" : "text-white ring-1 ring-white/30 hover:bg-white/10"}`}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />{action}<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      );
    })}
  </ul>
);

const Hero = ({ project, loading }) => (
  <section className="relative overflow-hidden bg-ocean-794 text-white dark:bg-ocean-910">
    <HeroBackdrop />
    <div className="relative mx-auto max-w-[1280px] px-5 pb-7 pt-14 sm:px-8 sm:pb-[4.5rem] sm:pt-28">
      <Link to="/projects" className="-ml-1 inline-flex h-12 items-center gap-2 rounded-lg px-1 text-sm font-semibold text-ocean-145 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-222"><FiArrowLeft className="h-4 w-4" aria-hidden="true" />All projects</Link>
      <div className="mt-1 md:mt-4 md:grid md:grid-cols-[15rem_minmax(0,1fr)] md:items-center md:gap-10 lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:gap-12">
        {loading
          ? <div className="h-[11.5rem] animate-pulse rounded-[1.375rem] bg-white/10 sm:h-56 sm:rounded-[2rem] lg:h-[16.25rem]" />
          : project && <ProjectLogo project={project} nameClass="text-3xl" className="h-[11.5rem] rounded-[1.375rem] !bg-ocean-20 sm:h-56 sm:rounded-[2rem] lg:h-[16.25rem]" />}
        <div className="max-md:mt-5">
          {project && <ProjectStatus status={project.status} onDark className="text-sm sm:text-[15px]" />}
          <h1 className="mt-1.5 text-[2.125rem] font-semibold leading-[1.1] tracking-[-0.03em] text-balance break-words sm:mt-3 sm:text-6xl sm:leading-[1.05]">{loading ? "Loading…" : project ? project.name : "Not found"}</h1>
          {project && <p className="mt-2.5 max-w-2xl text-pretty text-base leading-normal text-ocean-114 sm:mt-4 sm:text-xl sm:leading-relaxed">{project.tagline}</p>}
          {project?.links.length > 0 && <ProjectLinks links={project.links} />}
        </div>
      </div>
    </div>
  </section>
);

const Team = ({ team }) => (
  <ul className="mt-2 divide-y divide-ocean-69 dark:divide-white/10">
    {team.map((member, i) => (
      <li key={i} className="flex items-center gap-3 py-3">
        <Avatar name={member.name} src={member.imageUrl} className="h-10 w-10 text-sm" />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-snug text-slate-900 dark:text-white">{member.name}</p>
          {member.role && <p className={`text-sm leading-snug ${muted}`}>{member.role}</p>}
        </div>
        {member.linkedinUrl && (
          <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on LinkedIn (opens in a new tab)`} className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ocean-573 transition-colors hover:bg-ocean-67 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461 dark:text-ocean-316 dark:hover:bg-white/5"><FiLinkedin className="h-[18px] w-[18px]" aria-hidden="true" /></a>
        )}
      </li>
    ))}
  </ul>
);

const MoreProjects = ({ projects }) => (
  <section>
    <h2 className={heading}>More from the chapter</h2>
    <ul className="mt-4 grid gap-3.5 sm:mt-6 sm:gap-5 lg:grid-cols-2">
      {projects.map((project) => (
        <li key={project.id}>
          <Link to={projectPath(project)} className={`flex h-full items-center gap-4 rounded-3xl p-3 transition-colors hover:ring-ocean-222 sm:gap-6 sm:p-5 dark:hover:ring-white/25 focus-visible:outline-none focus-visible:!ring-2 focus-visible:!ring-ocean-461 ${card}`}>
            <ProjectLogo project={project} nameClass="text-sm sm:text-lg" className="h-20 w-28 shrink-0 rounded-2xl sm:h-[7.25rem] sm:w-44" />
            <span className="min-w-0 flex-1">
              <ProjectStatus status={project.status} className="text-[13px]" />
              <h3 className="mt-1 text-lg font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-white">{project.name}</h3>
              <span className={`mt-1 line-clamp-3 text-sm leading-normal sm:line-clamp-2 sm:text-[15px] ${muted}`}>{project.tagline}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

// One project's own page: what it is, what it does, how it looks, who built it and with what. Parts the admins left
// empty are left out. /projects/1-taskstream; the wrong words after the number are corrected in place.
const ProjectPage = () => {
  const { slug } = useParams();
  const id = idFromSlug(slug);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data, loading: fetching, error: failure } = useDetails(Boolean(id), id, fetchProjectById, notFound);
  const { projects } = useProjects();

  const loading = Boolean(id) && fetching;
  const error = id ? failure : notFound;
  const project = loading || error ? null : data;
  const canonical = project ? projectPath(project) : null;
  useEffect(() => {
    if (canonical && canonical !== pathname) navigate(canonical, { replace: true });
  }, [canonical, pathname, navigate]);

  usePageMeta({ title: "Project", noindex: Boolean(error) }, project ? {
    title: project.name,
    description: summary(`${project.tagline} ${project.description || ""}`.trim(), 160),
    path: canonical,
    image: project.screenshots[0] || project.logoUrl,
  } : undefined);
  useStructuredData(project ? appSchema(project, `${siteUrl}${canonical}`) : null);

  const others = projects.filter((p) => p.id !== id).slice(0, 2);
  const hasAside = project && (project.team.length > 0 || project.technologies.length > 0);

  return (
    <SiteLayout>
      <Hero project={project} loading={loading} />
      <div className="mx-auto max-w-[1280px] space-y-9 px-5 pb-11 pt-8 sm:space-y-[4.5rem] sm:px-8 sm:pb-24 sm:pt-16">
        {loading ? <div className={`h-72 rounded-3xl ${skeleton}`} aria-busy="true" /> : error ? (
          <EmptyState icon={FiAlertCircle} tone="error" title="We couldn't find this page" text={error}>
            <Link to="/projects" className={secondaryButton}>All projects</Link>
          </EmptyState>
        ) : (
          <>
            {/* On phones the team and technologies come after the screenshots, so the two columns are only a grid from lg up */}
            <div className={`flex flex-col gap-9 sm:gap-14 ${hasAside ? "lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-x-16 lg:gap-y-[4.5rem]" : ""}`}>
              <div className="flex min-w-0 flex-col gap-9 empty:hidden sm:gap-14">
                {project.description && (
                  <section className="max-w-[52rem]">
                    <h2 className={heading}>About the project</h2>
                    <p className="mt-3 whitespace-pre-line text-pretty text-base leading-[1.65] text-slate-700 sm:mt-4 sm:text-lg sm:leading-[1.7] dark:text-ocean-239">{project.description}</p>
                  </section>
                )}
                {project.features.length > 0 && (
                  <section>
                    <h2 className={heading}>What it does</h2>
                    <ul className="mt-3.5 grid gap-x-10 sm:mt-5 sm:grid-cols-2">
                      {project.features.map((feature, i) => (
                        <li key={i} className="border-t border-ocean-106 py-3.5 sm:py-[1.125rem] dark:border-white/10">
                          <h3 className="font-semibold leading-snug text-slate-900 sm:text-[17px] dark:text-white">{feature.title}</h3>
                          {feature.text && <p className={`mt-1 text-pretty text-[15px] leading-normal sm:mt-1.5 ${muted}`}>{feature.text}</p>}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
              {project.screenshots.length > 0 && (
                <section className="min-w-0 lg:order-last lg:col-span-full">
                  <h2 className={heading}>Screenshots</h2>
                  <div className="mt-3.5 sm:mt-5"><ProjectScreenshots name={project.name} images={project.screenshots} /></div>
                </section>
              )}
              {hasAside && (
                <aside className="flex flex-col gap-9">
                  {project.team.length > 0 && (
                    <section className="lg:rounded-3xl lg:bg-white lg:p-6 lg:pb-3 lg:ring-1 lg:ring-ocean-106 dark:lg:bg-ocean-871 dark:lg:ring-white/10">
                      <h2 className={sideHeading}>The team</h2>
                      <Team team={project.team} />
                    </section>
                  )}
                  {project.technologies.length > 0 && (
                    <section>
                      <h2 className={sideHeading}>Built with</h2>
                      <ul className="mt-3.5 flex flex-wrap gap-2 sm:mt-4">{project.technologies.map((name) => <li key={name} className={chip}>{name}</li>)}</ul>
                    </section>
                  )}
                </aside>
              )}
            </div>
            {others.length > 0 && <MoreProjects projects={others} />}
          </>
        )}
      </div>
    </SiteLayout>
  );
};

export default ProjectPage;
