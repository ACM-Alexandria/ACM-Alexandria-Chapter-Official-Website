import api from "./api";

const errorMessage = (error, fallback) =>
  error.response?.data?.message || error.response?.data?.error || fallback;

const call = async (request, fallback) => {
  try {
    return (await request()).data;
  } catch (error) {
    console.error(fallback, error);
    throw new Error(errorMessage(error, fallback));
  }
};

// Public: the published projects, and one of them in full
export const fetchProjects = () => call(() => api.get("/api/projects"), "Unable to load the projects.");
export const fetchProjectById = (id) => call(() => api.get(`/api/projects/${id}`), "Unable to load the project.");

// Admin: drafts included
export const fetchAllProjects = () => call(() => api.get("/api/projects/manage"), "Unable to load the projects.");
export const createProject = (project) => call(() => api.post("/api/projects", project), "Unable to add the project.");
export const updateProject = (id, project) => call(() => api.put(`/api/projects/${id}`, project), "Unable to save the project.");
export const deleteProject = (id) => call(() => api.delete(`/api/projects/${id}`), "Unable to delete the project.");
export const reorderProjects = (ids) => call(() => api.put("/api/projects/reorder", ids), "Unable to save the new order.");
