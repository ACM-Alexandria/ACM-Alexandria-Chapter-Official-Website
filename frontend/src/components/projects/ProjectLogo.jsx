// A project's logo on a light tile. The tile stays light in dark mode, since most logos are drawn for a light
// background. Without a logo it shows the name.
const ProjectLogo = ({ project, className = "", nameClass = "text-2xl" }) => (
  <span className={`flex items-center justify-center overflow-hidden bg-ocean-31 dark:bg-ocean-20 ${className}`}>
    {project.logoUrl
      ? <img src={project.logoUrl} alt="" className="max-h-[56%] max-w-[72%] object-contain" />
      : <span aria-hidden="true" className={`px-4 text-center font-semibold tracking-tight text-ocean-676 ${nameClass}`}>{project.name}</span>}
  </span>
);

export default ProjectLogo;
