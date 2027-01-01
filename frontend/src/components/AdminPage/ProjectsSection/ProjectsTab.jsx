import { useCallback, useEffect, useMemo, useState } from "react";
import { FiAlertTriangle, FiArrowDown, FiArrowUp, FiBox, FiEdit2, FiExternalLink, FiTrash2 } from "react-icons/fi";
import { MdDragIndicator } from "react-icons/md";
import { PROJECT_LINK_TYPES, PROJECT_STATUSES } from "../../../constants/projects";
import useThemedDialog from "../../../hooks/useThemedDialog";
import { deleteProject, fetchAllProjects, reorderProjects } from "../../../services/projectsService";
import { projectPath } from "../../../utils/slug";
import { Highlight } from "../../ThemedDialog";
import ProjectLogo from "../../projects/ProjectLogo";
import ResourceToolbar from "../SharedComponents/ResourceToolbar";
import RowActions from "../SharedComponents/RowActions";
import {
  noticeClass, panelClass, primaryButtonClass, rowBorderClass, tableClass, tableFrameClass, tableHeadRowClass,
  tagBrandClass, tagMutedClass, tagSuccessClass, tagWarnClass,
} from "../SharedComponents/adminStyles";
import ProjectFormModal from "./ProjectFormModal";

const statusTags = { LIVE: tagSuccessClass, COMING_SOON: tagBrandClass, IN_DEVELOPMENT: tagWarnClass };

const moved = (list, from, to) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

// The chapter's projects: add, edit, delete, and set the order they show in on the site. Rows are dragged by their
// handle, moved with the arrow keys on it, or moved from the actions sheet on phones.
const ProjectsTab = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null); // null, or { project } with project null for a new one
  const [dragged, setDragged] = useState(null);
  const [target, setTarget] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const { dialog, confirm } = useThemedDialog();

  const load = useCallback(async () => {
    try {
      setProjects(await fetchAllProjects());
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const query = search.trim().toLowerCase();
  const shown = useMemo(
    () => projects.filter((p) => [p.name, p.tagline].some((text) => text?.toLowerCase().includes(query))),
    [projects, query],
  );
  // The order is of the whole list, so it can't be changed while a search hides part of it.
  const canReorder = !query && projects.length > 1;

  const move = async (from, to) => {
    if (!canReorder || from === to || to < 0 || to >= projects.length) return;
    const next = moved(projects, from, to);
    setProjects(next);
    setError("");
    setAnnouncement(`${projects[from].name} moved to position ${to + 1} of ${projects.length}.`);
    try {
      await reorderProjects(next.map((p) => p.id));
    } catch (failure) {
      setError(failure.message);
      load();
    }
  };

  const remove = async (project) => {
    const confirmed = await confirm({
      tone: "danger",
      title: "Delete Project?",
      description: <>Deleting <Highlight>{project.name}</Highlight> removes it and its page from the site for good. To only hide it, edit it and turn off Published.</>,
      confirmLabel: "Yes, Delete",
    });
    if (!confirmed) return;
    setError("");
    try {
      await deleteProject(project.id);
      setProjects((list) => list.filter((p) => p.id !== project.id));
    } catch (failure) {
      setError(failure.message);
    }
  };

  const endDrag = () => { setDragged(null); setTarget(null); };

  const handleKeys = (event, index) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    move(index, index + step);
  };

  return (
    <div>
      <ResourceToolbar
        title="Manage projects"
        description="Shown on the site in this order. Drafts are hidden from visitors."
        onAdd={() => setForm({ project: null })}
        addLabel="Add project"
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search projects"
      />

      {error && (
        <div role="alert" className={`mb-5 flex items-start gap-2.5 ${noticeClass.error}`}>
          <FiAlertTriangle className="mt-px h-5 w-5 shrink-0" aria-hidden="true" /><p>{error}</p>
        </div>
      )}
      <p aria-live="polite" className="sr-only">{announcement}</p>

      {loading ? (
        <p className="py-16 text-center text-sm text-slate-600 dark:text-slate-400">Loading projects…</p>
      ) : shown.length === 0 ? (
        <div className={`${panelClass} px-6 py-14 text-center`}>
          <FiBox className="mx-auto h-8 w-8 text-ocean-461" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">{query ? "No projects match your search" : "No projects yet"}</p>
          {!query && !error && (
            <>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">The Projects section shows on the home page once one is published.</p>
              <button type="button" onClick={() => setForm({ project: null })} className={`mt-5 ${primaryButtonClass}`}>Add the first project</button>
            </>
          )}
        </div>
      ) : (
        <div className={tableFrameClass}>
          <table className={tableClass}>
            <thead>
              <tr className={tableHeadRowClass}>
                <th scope="col" className="hidden w-11 py-3 @min-[560px]:table-cell"><span className="sr-only">Order</span></th>
                <th scope="col" className="px-3 py-3">Project</th>
                <th scope="col" className="hidden px-3 py-3 @min-[560px]:table-cell">Status</th>
                <th scope="col" className="hidden px-3 py-3 @min-[720px]:table-cell">Links</th>
                <th scope="col" className="hidden px-3 py-3 @min-[640px]:table-cell">Visibility</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((project, index) => {
                const status = <span className={statusTags[project.status] || tagMutedClass}>{PROJECT_STATUSES[project.status]}</span>;
                const visibility = <span className={project.published ? tagSuccessClass : tagMutedClass}>{project.published ? "Published" : "Draft"}</span>;
                const cell = `${rowBorderClass} align-middle ${target === index && dragged !== null && dragged !== index ? "bg-ocean-67 dark:bg-ocean-808" : ""}`;
                return (
                  <tr
                    key={project.id}
                    className={`group ${dragged === index ? "opacity-50" : ""}`}
                    onDragOver={(event) => { if (dragged !== null) { event.preventDefault(); setTarget(index); } }}
                    onDrop={(event) => { event.preventDefault(); if (dragged !== null) move(dragged, index); endDrag(); }}
                  >
                    {/* Narrow tables reorder from the actions sheet instead, since touch screens can't drag rows */}
                    <td className={`${cell} hidden pl-2 @min-[560px]:table-cell`}>
                      {/* Not a <button>: Firefox doesn't let those be dragged */}
                      <div
                        role="button"
                        tabIndex={canReorder ? 0 : -1}
                        aria-disabled={!canReorder}
                        draggable={canReorder}
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", project.name);
                          event.dataTransfer.setDragImage(event.currentTarget.closest("tr"), 20, 20);
                          setDragged(index);
                        }}
                        onDragEnd={endDrag}
                        onKeyDown={(event) => handleKeys(event, index)}
                        aria-label={`Move ${project.name}, position ${index + 1} of ${projects.length}. Use the up and down arrow keys.`}
                        title="Drag to reorder"
                        className="flex h-10 w-9 cursor-grab items-center justify-center rounded-lg text-slate-500 transition-colors hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461/50 active:cursor-grabbing aria-disabled:cursor-default aria-disabled:opacity-30 dark:text-slate-400 dark:hover:text-slate-100"
                      >
                        <MdDragIndicator className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </td>
                    <td className={`${cell} px-3 py-3.5`}>
                      <div className="flex items-center gap-3.5">
                        <ProjectLogo project={project} nameClass="text-[10px]" className="h-[52px] w-[76px] shrink-0 rounded-[10px] ring-1 ring-slate-200 @max-[420px]:hidden dark:ring-ocean-745" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{project.name}</p>
                          <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-slate-600 dark:text-slate-400">{project.tagline}</p>
                          <div className="mt-2 flex flex-wrap gap-1.5 @min-[560px]:hidden">{status}{visibility}</div>
                        </div>
                      </div>
                    </td>
                    <td className={`${cell} hidden px-3 @min-[560px]:table-cell`}>{status}</td>
                    <td className={`${cell} hidden px-3 @min-[720px]:table-cell`}>
                      <ul className="flex gap-2.5 text-slate-600 dark:text-slate-400">
                        {project.links.map(({ type }, i) => {
                          const { icon: Icon, label } = PROJECT_LINK_TYPES[type];
                          return <li key={i} title={label}><Icon className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{label}</span></li>;
                        })}
                      </ul>
                    </td>
                    <td className={`${cell} hidden px-3 @min-[640px]:table-cell`}>{visibility}</td>
                    <td className={`${cell} px-4 text-right`}>
                      <RowActions
                        name={project.name}
                        subtitle={project.tagline}
                        from="compact"
                        actions={[
                          { key: "view", label: "View page", icon: FiExternalLink, onClick: () => window.open(projectPath(project), "_blank", "noopener"), hidden: !project.published, keepSpace: true },
                          { key: "edit", label: "Edit", icon: FiEdit2, onClick: () => setForm({ project }) },
                          { key: "up", label: "Move up", icon: FiArrowUp, sheetOnly: true, hidden: !canReorder || index === 0, onClick: () => move(index, index - 1) },
                          { key: "down", label: "Move down", icon: FiArrowDown, sheetOnly: true, hidden: !canReorder || index === projects.length - 1, onClick: () => move(index, index + 1) },
                          { key: "delete", label: "Delete", icon: FiTrash2, danger: true, onClick: () => remove(project) },
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <ProjectFormModal
          project={form.project}
          confirm={confirm}
          onClose={() => setForm(null)}
          onSaved={() => { setForm(null); setError(""); load(); }}
        />
      )}
      {dialog}
    </div>
  );
};

export default ProjectsTab;
