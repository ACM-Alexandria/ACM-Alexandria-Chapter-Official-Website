import { useEffect, useState } from "react";

// The id of the section crossing the middle of the screen, or null, for the phone tab bar. `ids` is a space-separated
// list; `covers` maps an id to every element id that counts as that section (just its own when left out), and has to
// be a constant. The page loads its sections after its data, so each check looks them up again.
export const useSectionInView = (ids, covers = {}) => {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    if (!ids) return undefined;
    let frame;
    const crosses = (id) => {
      const middle = window.innerHeight / 2;
      const box = document.getElementById(id)?.getBoundingClientRect();
      return Boolean(box) && box.top <= middle && box.bottom > middle;
    };
    const check = () => setCurrent(ids.split(" ").find((id) => (covers[id] || [id]).some(crosses)) || null);
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [ids, covers]);

  return ids ? current : null;
};
