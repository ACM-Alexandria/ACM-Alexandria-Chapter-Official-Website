// The first thing the Tab key reaches on a page: hidden until focused, it moves keyboard and screen reader users past
// the navigation to the page's <main id="main">.
const skip = (event) => {
  const main = document.getElementById("main");
  if (!main) return;
  // Handled here, so the smooth scroller doesn't also glide to it.
  event.preventDefault();
  event.stopPropagation();
  main.setAttribute("tabindex", "-1");
  main.style.outline = "none";
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: "start" });
};

const SkipLink = () => (
  <a href="#main" onClick={skip} className="sr-only focus:not-sr-only focus:!fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:!px-5 focus:!py-3 focus:text-sm focus:font-semibold focus:text-ocean-676 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ocean-461">
    Skip to content
  </a>
);

export default SkipLink;
