import { useEffect, useState } from "react";

const SLACK = 8; // Ignore jitter smaller than this many pixels.

// True while the page is being scrolled down, false again as soon as it is scrolled up or near the top. The phone
// header uses it to get out of the way while reading.
export const useHideOnScroll = (after = 120) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < after) setHidden(false);
      else if (Math.abs(y - last) < SLACK) return;
      else setHidden(y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [after]);

  return hidden;
};
