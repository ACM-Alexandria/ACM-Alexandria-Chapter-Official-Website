import { useEffect, useState } from "react";
import { fetchProjects } from "../services/projectsService";

// The published projects, in the order the admins set.
const useProjects = () => {
  const [state, setState] = useState({ projects: [], loading: true, error: false });

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((projects) => { if (active) setState({ projects: projects || [], loading: false, error: false }); })
      .catch(() => { if (active) setState({ projects: [], loading: false, error: true }); });
    return () => { active = false; };
  }, []);

  return state;
};

export default useProjects;
