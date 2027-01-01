import { useId, useState } from "react";
import { FiAlertTriangle, FiLoader, FiPlus, FiTrash2, FiUploadCloud, FiX } from "react-icons/fi";
import { PROJECT_LINK_TYPES, PROJECT_STATUSES } from "../../../constants/projects";
import useImageUpload from "../../../hooks/useImageUpload";
import { createProject, updateProject } from "../../../services/projectsService";
import ProjectLogo from "../../projects/ProjectLogo";
import ModalShell from "../SharedComponents/ModalShell";
import ToggleRow from "../SharedComponents/ToggleRow";
import {
  fieldClass, hintClass, iconButtonDangerClass, labelClass, noticeClass, primaryButtonClass, secondaryButtonClass, textareaClass,
} from "../SharedComponents/adminStyles";
import TeamMemberRow from "./TeamMemberRow";
import { emptyFeature, emptyLink, emptyMember, moved, problemWith, toForm, toProject } from "./projectForm";
import useDragOrder from "./useDragOrder";

const TAGLINE_MAX = 120;
const SCREENSHOTS_MAX = 12;

const Group = ({ title, hint, children }) => (
  <fieldset className="min-w-0 border-t border-slate-200 pt-5 dark:border-ocean-800">
    <legend className="float-left w-full text-[15px] font-semibold text-slate-900 dark:text-slate-100">{title}</legend>
    <p className={`clear-both ${hintClass}`}>{hint}</p>
    <div className="mt-3.5 space-y-2.5">{children}</div>
  </fieldset>
);

const RemoveButton = ({ label, onClick }) => (
  <button type="button" onClick={onClick} aria-label={label} title={label} className={`${iconButtonDangerClass} !h-10 !w-10 shrink-0`}>
    <FiTrash2 className="h-4 w-4" aria-hidden="true" />
  </button>
);

const AddButton = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className={secondaryButtonClass}><FiPlus className="h-4 w-4" aria-hidden="true" />{children}</button>
);

const uploadError = (message) => message && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">{message}</p>;

// A file input that fills its (relative) parent, so the parent looks and acts like a button.
const FileInput = ({ label, onFiles, ...props }) => (
  <input
    type="file"
    accept="image/*"
    aria-label={label}
    onChange={(event) => { const files = [...event.target.files]; event.target.value = ""; onFiles(files); }}
    className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
    {...props}
  />
);

const LogoField = ({ form, set, busy, uploading, onUploadingChange }) => {
  const { upload, error } = useImageUpload({ onUploaded: (logoUrl) => set({ logoUrl }), onUploadingChange, disabled: busy });
  return (
    <div>
      <p className={`mb-1.5 ${labelClass}`}>Logo</p>
      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-ocean-745 dark:bg-ocean-916/60">
        <ProjectLogo project={{ logoUrl: form.logoUrl, name: form.name || "No logo yet" }} nameClass="text-xs" className="h-24 w-36 shrink-0 rounded-xl !bg-ocean-20 ring-1 ring-ocean-106" />
        <p className={`min-w-[10rem] flex-1 leading-relaxed ${hintClass}`}>A PNG with a transparent background looks best. It always sits on a light tile, in light and dark mode.</p>
        <span className={`relative ${secondaryButtonClass} focus-within:ring-2 focus-within:ring-ocean-461/50 ${busy ? "opacity-60" : ""}`}>
          {uploading ? "Uploading…" : form.logoUrl ? "Replace" : "Upload"}
          <FileInput label={form.logoUrl ? "Replace logo" : "Upload logo"} disabled={busy} onFiles={([file]) => upload(file)} />
        </span>
      </div>
      {error && <div className="mt-1.5">{uploadError(error)}</div>}
    </div>
  );
};

const Screenshots = ({ form, setForm, busy, uploading, onUploadingChange }) => {
  const { upload, error } = useImageUpload({
    onUploaded: (url) => setForm((f) => ({ ...f, screenshots: [...f.screenshots, url] })),
    onUploadingChange,
    disabled: busy,
  });
  const { screenshots } = form;
  const uploadAll = async (files) => {
    for (const file of files.slice(0, SCREENSHOTS_MAX - screenshots.length)) await upload(file);
  };
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {screenshots.map((url, i) => (
          <li key={url} className="relative overflow-hidden rounded-xl bg-ocean-67 ring-1 ring-slate-200 dark:bg-ocean-808 dark:ring-ocean-745">
            <img src={url} alt={`Screenshot ${i + 1}`} className="aspect-[16/10] w-full object-cover object-top" />
            <div className="absolute inset-x-1.5 bottom-1.5 flex items-end justify-between gap-1.5">
              {i === 0
                ? <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-ocean-676 shadow">Main</span>
                : <button type="button" onClick={() => setForm((f) => ({ ...f, screenshots: [url, ...f.screenshots.filter((s) => s !== url)] }))} className="h-9 rounded-lg bg-white px-2.5 text-xs font-semibold text-slate-700 shadow transition-colors hover:text-ocean-676 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461">Make main<span className="sr-only"> screenshot: number {i + 1}</span></button>}
              <button type="button" onClick={() => setForm((f) => ({ ...f, screenshots: f.screenshots.filter((s) => s !== url) }))} aria-label={`Remove screenshot ${i + 1}`} title="Remove" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-rose-600 shadow transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"><FiTrash2 className="h-4 w-4" aria-hidden="true" /></button>
            </div>
          </li>
        ))}
        {screenshots.length < SCREENSHOTS_MAX && (
          <li
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); uploadAll([...event.dataTransfer.files]); }}
            className={`relative flex aspect-[16/10] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed text-[13px] font-medium text-slate-700 transition-colors focus-within:ring-2 focus-within:ring-ocean-461/50 dark:text-slate-300 ${busy ? "border-ocean-461/40 bg-ocean-461/5" : "border-slate-300 hover:border-ocean-461/60 hover:bg-slate-50 dark:border-ocean-745 dark:hover:bg-ocean-845/60"}`}
          >
            {uploading ? <FiLoader className="h-6 w-6 animate-spin text-ocean-461 motion-reduce:animate-none" aria-hidden="true" /> : <FiUploadCloud className="h-6 w-6 text-slate-500" aria-hidden="true" />}
            <span role={uploading ? "status" : undefined}>{uploading ? "Uploading…" : "Add images"}</span>
            <FileInput label="Add screenshots" multiple disabled={busy} onFiles={uploadAll} />
          </li>
        )}
      </ul>
      {uploadError(error)}
    </>
  );
};

const Technologies = ({ values, draft, setDraft, onChange }) => {
  const add = () => {
    const name = draft.trim().replace(/,$/, "").trim();
    if (name && !values.some((v) => v.toLowerCase() === name.toLowerCase())) onChange([...values, name]);
    setDraft("");
  };
  return (
    <div className="flex min-h-10 flex-wrap items-center gap-2 rounded-lg border border-slate-300 bg-white p-1.5 transition-colors focus-within:border-ocean-461 focus-within:ring-2 focus-within:ring-ocean-461/25 dark:border-ocean-745 dark:bg-ocean-916">
      {values.map((name) => (
        <span key={name} className="inline-flex h-8 items-center rounded-lg bg-ocean-67 pl-3 text-[13px] font-semibold text-ocean-637 dark:bg-ocean-808 dark:text-ocean-316">
          {name}
          <button type="button" onClick={() => onChange(values.filter((v) => v !== name))} aria-label={`Remove ${name}`} className="flex h-8 w-8 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461"><FiX className="h-3.5 w-3.5" aria-hidden="true" /></button>
        </span>
      ))}
      <input
        aria-label="Add a technology"
        value={draft}
        maxLength={40}
        placeholder={values.length ? "Add…" : "React, Spring Boot…"}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={add}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") { event.preventDefault(); add(); }
          if (event.key === "Backspace" && !draft) onChange(values.slice(0, -1));
        }}
        className="h-8 min-w-24 flex-1 bg-transparent px-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-500 dark:text-slate-100"
      />
    </div>
  );
};

// Add or edit a project: everything its page shows, in the order the page shows it.
const ProjectFormModal = ({ project, confirm, onClose, onSaved }) => {
  const id = useId();
  const [form, setForm] = useState(() => toForm(project));
  const [initial] = useState(() => JSON.stringify(toProject(form)));
  const [techDraft, setTechDraft] = useState("");
  const [uploading, setUploading] = useState(null); // "logo", "screenshots" or null
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const busy = saving || uploading !== null;

  const set = (changes) => setForm((f) => ({ ...f, ...changes }));
  const setRow = (list, key, changes) => setForm((f) => ({ ...f, [list]: f[list].map((r) => (r.key === key ? { ...r, ...changes } : r)) }));
  const addRow = (list, value) => setForm((f) => ({ ...f, [list]: [...f[list], value] }));
  const removeRow = (list, key) => setForm((f) => ({ ...f, [list]: f[list].filter((r) => r.key !== key) }));
  const trackUpload = (name) => (active) => setUploading(active ? name : null);

  const [announcement, setAnnouncement] = useState("");
  const memberName = (member, i) => member.name.trim() || `member ${i + 1}`;
  const { listRef: teamRef, handleProps, from: draggedMember, gap } = useDragOrder({
    count: form.team.length,
    disabled: busy,
    onMove: (from, to) => {
      setForm((f) => ({ ...f, team: moved(f.team, from, to) }));
      setAnnouncement(`${memberName(form.team[from], from)} moved to position ${to + 1} of ${form.team.length}.`);
    },
  });
  const dropLine = (i) => {
    if (gap === i) return "above";
    return gap === form.team.length && i === form.team.length - 1 ? "below" : null;
  };

  const usedTypes = form.links.map((l) => l.type);
  const freeType = Object.keys(PROJECT_LINK_TYPES).find((type) => !usedTypes.includes(type));

  // A long form is easy to lose to a stray click outside it, so leaving with changes asks first.
  const close = async () => {
    const changed = techDraft.trim() || JSON.stringify(toProject(form)) !== initial;
    if (changed) {
      const leave = await confirm({ tone: "warning", title: "Discard Your Changes?", description: "What you typed here isn't saved yet.", confirmLabel: "Discard", cancelLabel: "Keep Editing" });
      if (!leave) return;
    }
    onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const values = toProject(form);
    const problem = problemWith(values);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError("");
    try {
      await (project ? updateProject(project.id, values) : createProject(values));
      onSaved();
    } catch (failure) {
      setError(failure.message);
      setSaving(false);
    }
  };

  // On phones the first field and the remove button share a line and the other fields go under them.
  const below = "max-sm:order-last max-sm:col-span-2";
  const line = "grid grid-cols-[minmax(0,1fr)_auto] gap-2 max-sm:pb-2";

  return (
    <ModalShell
      open
      onClose={close}
      onSubmit={submit}
      size="lg"
      busy={busy}
      title={project ? "Edit project" : "Add project"}
      footer={
        <>
          {/* Next to Save, so it is seen wherever the form is scrolled to */}
          {error && <p role="alert" className={`flex items-start gap-2 sm:mr-auto !py-2 ${noticeClass.error}`}><FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{error}</p>}
          <button type="button" onClick={close} disabled={busy} className={`${secondaryButtonClass} shrink-0 self-center max-sm:w-full`}>Cancel</button>
          <button type="submit" disabled={busy} className={`${primaryButtonClass} shrink-0 self-center max-sm:w-full`}>{saving ? "Saving…" : "Save"}</button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-name`} className={`mb-1.5 block ${labelClass}`}>Name</label>
            <input id={`${id}-name`} required maxLength={80} value={form.name} onChange={(e) => set({ name: e.target.value })} className={fieldClass} />
          </div>
          <div>
            <label htmlFor={`${id}-status`} className={`mb-1.5 block ${labelClass}`}>Status</label>
            <select id={`${id}-status`} value={form.status} onChange={(e) => set({ status: e.target.value })} className={fieldClass}>
              {Object.entries(PROJECT_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <label htmlFor={`${id}-tagline`} className={labelClass}>Short description</label>
            <span id={`${id}-tagline-hint`} className={hintClass}>{form.tagline.length} / {TAGLINE_MAX}, shown on the home page</span>
          </div>
          <input id={`${id}-tagline`} required maxLength={TAGLINE_MAX} aria-describedby={`${id}-tagline-hint`} value={form.tagline} onChange={(e) => set({ tagline: e.target.value })} className={fieldClass} />
        </div>

        <LogoField form={form} set={set} busy={busy} uploading={uploading === "logo"} onUploadingChange={trackUpload("logo")} />

        <Group title="Links" hint="Each one becomes a button on the project page. Leave out the ones you don't have yet.">
          {form.links.map((link) => (
            <div key={link.key} className={`${line} sm:grid-cols-[9.5rem_minmax(0,1fr)_auto]`}>
              <select aria-label="Link type" value={link.type} onChange={(e) => setRow("links", link.key, { type: e.target.value })} className={fieldClass}>
                {Object.entries(PROJECT_LINK_TYPES).map(([value, { label }]) => <option key={value} value={value} disabled={value !== link.type && usedTypes.includes(value)}>{label}</option>)}
              </select>
              <input type="text" inputMode="url" autoCapitalize="none" aria-label={`${PROJECT_LINK_TYPES[link.type].label} address`} placeholder="https://" maxLength={500} value={link.url} onChange={(e) => setRow("links", link.key, { url: e.target.value })} className={`${fieldClass} ${below}`} />
              <RemoveButton label={`Remove ${PROJECT_LINK_TYPES[link.type].label} link`} onClick={() => removeRow("links", link.key)} />
            </div>
          ))}
          {freeType && <AddButton onClick={() => addRow("links", emptyLink(freeType))}>Add link</AddButton>}
        </Group>

        <Group title="About" hint="Shown in full on the project page. Leave an empty line between paragraphs.">
          <textarea aria-label="About" rows={6} maxLength={10000} value={form.description} onChange={(e) => set({ description: e.target.value })} className={`${textareaClass} resize-y leading-relaxed`} />
        </Group>

        <Group title="What it does" hint="A short name and one sentence for each feature.">
          {form.features.map((feature) => (
            <div key={feature.key} className={`${line} sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]`}>
              <input aria-label="Feature name" placeholder="Name" maxLength={80} value={feature.title} onChange={(e) => setRow("features", feature.key, { title: e.target.value })} className={fieldClass} />
              <input aria-label="Feature description" placeholder="One sentence" maxLength={250} value={feature.text} onChange={(e) => setRow("features", feature.key, { text: e.target.value })} className={`${fieldClass} ${below}`} />
              <RemoveButton label={`Remove feature ${feature.title}`.trim()} onClick={() => removeRow("features", feature.key)} />
            </div>
          ))}
          {form.features.length < 20 && <AddButton onClick={() => addRow("features", emptyFeature())}>Add feature</AddButton>}
        </Group>

        <Group title="Screenshots" hint="The main one is shown largest. Images up to 5 MB each.">
          <Screenshots form={form} setForm={setForm} busy={busy} uploading={uploading === "screenshots"} onUploadingChange={trackUpload("screenshots")} />
        </Group>

        <Group title="Built with" hint="Type a technology and press Enter.">
          <Technologies values={form.technologies} draft={techDraft} setDraft={setTechDraft} onChange={(technologies) => set({ technologies })} />
        </Group>

        <Group title="Team" hint="Search for the members who built it. Their name, photo and LinkedIn come from their account and stay up to date. You can also type the name of someone without an account. They show in this order: drag a row by its handle to move it.">
          <p aria-live="polite" className="sr-only">{announcement}</p>
          <div ref={teamRef} className="space-y-2.5 empty:hidden">
            {form.team.map((member, i) => (
              <TeamMemberRow
                key={member.key}
                member={member}
                linkedIds={form.team.map((m) => m.userId).filter(Boolean)}
                onChange={(changes) => setRow("team", member.key, changes)}
                removeButton={<RemoveButton label={`Remove ${member.name || "member"}`} onClick={() => removeRow("team", member.key)} />}
                dragging={draggedMember === i}
                dropLine={dropLine(i)}
                dragHandle={{
                  ...handleProps(i),
                  disabled: busy || form.team.length < 2,
                  "aria-label": `Move ${memberName(member, i)}, position ${i + 1} of ${form.team.length}. Use the up and down arrow keys.`,
                }}
              />
            ))}
          </div>
          {form.team.length < 60 && <AddButton onClick={() => addRow("team", emptyMember())}>Add member</AddButton>}
        </Group>

        <ToggleRow title="Published" description="Turn off to keep it as a draft only admins can see." checked={form.published} onChange={() => set({ published: !form.published })} />
      </div>
    </ModalShell>
  );
};

export default ProjectFormModal;
