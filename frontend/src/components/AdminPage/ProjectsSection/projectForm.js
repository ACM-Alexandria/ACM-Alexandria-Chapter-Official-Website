// The project form's values: turning a project into editable rows and back into what the API expects.

let nextKey = 0;
// Rows need a key that stays with them while others are added and removed.
export const row = (values) => ({ key: ++nextKey, ...values });

// A copy of the list with the item at `from` moved to `to`
export const moved = (list, from, to) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

export const emptyLink = (type) => row({ type, url: "" });
export const emptyFeature = () => row({ title: "", text: "" });
// userId links a member to their account, which then supplies the name, photo and LinkedIn
export const emptyMember = () => row({ userId: null, name: "", role: "", linkedinUrl: "", imageUrl: "" });

export const toForm = (project) => ({
  name: project?.name || "",
  tagline: project?.tagline || "",
  description: project?.description || "",
  logoUrl: project?.logoUrl || "",
  status: project?.status || "LIVE",
  published: project?.published ?? true,
  links: project ? project.links.map(row) : [emptyLink("WEBSITE")],
  features: project ? project.features.map((f) => row({ title: f.title, text: f.text || "" })) : [emptyFeature()],
  screenshots: project?.screenshots || [],
  technologies: project?.technologies || [],
  team: project ? project.team.map((m) => row({ userId: m.userId, name: m.name, role: m.role || "", linkedinUrl: m.userId ? "" : m.linkedinUrl || "", imageUrl: m.imageUrl || "" })) : [emptyMember()],
});

// "taskstream.com" -> "https://taskstream.com"
export const webAddress = (value) => {
  const url = value.trim();
  return !url || /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`;
};

const isWebAddress = (value) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol) && !/\s/.test(value);
  } catch {
    return false;
  }
};

// Rows left empty are dropped.
export const toProject = (form) => ({
  name: form.name.trim(),
  tagline: form.tagline.trim(),
  description: form.description.trim(),
  logoUrl: form.logoUrl,
  status: form.status,
  published: form.published,
  links: form.links.filter((l) => l.url.trim()).map((l) => ({ type: l.type, url: webAddress(l.url) })),
  features: form.features.filter((f) => f.title.trim() || f.text.trim()).map((f) => ({ title: f.title.trim(), text: f.text.trim() })),
  screenshots: form.screenshots,
  technologies: form.technologies,
  team: form.team
    .filter((m) => m.name.trim() || m.role.trim() || m.linkedinUrl.trim())
    .map((m) => ({ userId: m.userId, name: m.name.trim(), role: m.role.trim(), linkedinUrl: webAddress(m.linkedinUrl) })),
});

// The first problem in words, or null. The API checks again.
export const problemWith = (project) => {
  if (!project.name) return "Give the project a name.";
  if (!project.tagline) return "Write a short description.";
  if (project.links.some((l) => !isWebAddress(l.url))) return "One of the links isn't a web address. It should look like https://example.com.";
  if (project.features.some((f) => !f.title)) return "Every feature needs a name.";
  if (project.team.some((m) => !m.name)) return "Every team member needs a name.";
  if (project.team.some((m) => !m.userId && m.name.includes("@"))) return "Pick the team member from the list, or type their name instead of an email.";
  if (project.team.some((m) => m.linkedinUrl && !isWebAddress(m.linkedinUrl))) return "One of the LinkedIn addresses isn't a web address.";
  return null;
};
