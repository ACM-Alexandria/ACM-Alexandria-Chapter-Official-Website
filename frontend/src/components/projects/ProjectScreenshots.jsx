import { useState } from "react";
import Lightbox from "../ui/Lightbox";

// The first screenshot large with the next two beside it, and any others in rows under them. One or two share the
// width equally. On phones they are a row to swipe. Each opens full size.
const ProjectScreenshots = ({ name, images }) => {
  const [open, setOpen] = useState(null);
  const featured = images.length >= 3;
  const columns = featured ? "sm:grid-cols-3" : images.length === 2 ? "sm:grid-cols-2" : "";

  return (
    <>
      <ul className={`-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:grid sm:gap-4 sm:overflow-visible sm:px-0 ${columns}`}>
        {images.map((url, i) => {
          const main = featured && i === 0;
          return (
            <li key={url} className={`relative snap-start max-sm:shrink-0 ${images.length > 1 ? "max-sm:w-[86%]" : "max-sm:w-full"} ${main ? "sm:col-span-2 sm:row-span-2" : ""}`}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Open screenshot ${i + 1} of ${images.length} full size`}
                className={`group block w-full cursor-zoom-in overflow-hidden rounded-[1.125rem] bg-ocean-67 ring-1 ring-ocean-106 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461 sm:rounded-[1.375rem] dark:bg-ocean-808 dark:ring-white/10 ${main ? "aspect-[16/10] sm:absolute sm:inset-0 sm:aspect-auto sm:h-full" : "aspect-[16/10]"}`}
              >
                <img src={url} alt={`${name}, screenshot ${i + 1}`} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:!scale-100" />
              </button>
            </li>
          );
        })}
      </ul>
      {open !== null && <Lightbox images={images} startIndex={open} onClose={() => setOpen(null)} />}
    </>
  );
};

export default ProjectScreenshots;
