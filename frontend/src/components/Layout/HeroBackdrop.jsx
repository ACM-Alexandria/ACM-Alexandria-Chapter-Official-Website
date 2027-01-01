import NightSky from "../ui/NightSky";

// What a deep blue hero shows behind its content: a dot texture and a soft glow, and the night sky in dark mode.
const HeroBackdrop = () => (
  <>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08] dark:hidden" style={{ backgroundImage: "radial-gradient(var(--color-white) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
    <NightSky />
    <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-ocean-461/20 blur-3xl" />
  </>
);

export default HeroBackdrop;
