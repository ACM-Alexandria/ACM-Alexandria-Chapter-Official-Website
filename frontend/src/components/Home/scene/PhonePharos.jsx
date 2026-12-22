import { useCallback, useRef } from "react";
import { FiArrowRight } from "react-icons/fi";
import Pharos from "./Pharos";
import { pharosLight } from "./pharosGeometry";
import { meetCta, pharosLines } from "../homeContent";
import { useScrollFrame, clamp01 } from "../../../hooks/useScrollFrame";
import { useMediaQuery } from "../../../hooks/useStaticScene";

const stars = Array.from({ length: 44 }, (_, i) => ({ x: (i * 41.3) % 100, y: (i * 23.7) % 70, size: i % 6 === 0 ? 2.5 : 1.5, delay: (i % 5) * 0.8 }));
const waves = ["var(--color-ocean-682)", "var(--color-ocean-735)", "var(--color-ocean-794)"];

// The tower's stone, darker until its flame is lit.
const stone = (color) => `color-mix(in srgb, ${color} calc(50% + 50% * var(--light)), var(--color-ocean-910))`;
const degrees = (from, to) => (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
const middle = (node) => { const box = node.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; };

// The lighthouse on phones: the tower stands on the right with the sentence in short lines beside it. Only its light
// moves. As the scene scrolls up the screen, the dark tower's flame lights, the beam reaches out to the first line, and
// it swings down line by line to the last, where it rests while the button appears. It reverses on the way up. The
// angles are measured from the page, so the light meets each line on any screen. The scene is only as tall as what's in
// it. With reduced motion it is finished from the start.
const PhonePharos = () => {
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const sceneRef = useRef(null);
  const lampRef = useRef(null);
  const lineRefs = useRef([]);

  const onFrame = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    // Starts once the dark tower and most of the words are on screen, and is done while the whole scene is in view.
    const progress = still ? 1 : clamp01((0.5 - scene.getBoundingClientRect().top / window.innerHeight) / 0.44);
    const lamp = middle(lampRef.current);
    const light = clamp01(progress / 0.22);
    const reach = clamp01((progress - 0.18) / 0.2);
    const sweep = clamp01((progress - 0.4) / 0.48);
    // The angle to each line, in degrees clockwise from pointing right (straight left is 180).
    const angles = lineRefs.current.map((line) => (degrees(lamp, middle(line)) + 360) % 360);
    const beam = angles[0] + (angles.at(-1) - angles[0]) * sweep;
    const cta = clamp01((progress - 0.86) / 0.12);
    scene.style.setProperty("--light", light.toFixed(4));
    scene.style.setProperty("--reach", reach.toFixed(4));
    scene.style.setProperty("--beam", `${beam.toFixed(2)}deg`);
    scene.style.setProperty("--cta", cta.toFixed(4));
    lineRefs.current.forEach((line, i) => {
      const lit = Math.min(clamp01((reach - 0.4) / 0.6), clamp01((angles[i] + 9 - beam) / 9));
      line.style.opacity = (0.2 + 0.8 * lit).toFixed(3);
    });
    scene.toggleAttribute("data-lit", cta > 0.5);
  }, [still]);
  useScrollFrame(onFrame);

  return (
    <section
      ref={sceneRef}
      id="pharos"
      aria-label="The lighthouse of Alexandria"
      className="group relative -mt-px overflow-hidden bg-[linear-gradient(180deg,#0F3A5A_0%,#0A2740_16%,#06121D_48%,#0B2236_80%,#0F3A5A_100%)] px-5 pb-6 pt-6 dark:bg-[linear-gradient(180deg,#081826_0%,#06121D_42%,#0B2236_80%,#0F3A5A_100%)]"
      style={{ "--light": 0, "--reach": 0, "--beam": "180deg", "--cta": 0 }}
    >
      <div aria-hidden="true" className="absolute inset-0">
        {stars.map((s, i) => (
          <span key={i} className="absolute rounded-full bg-ocean-102" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animation: `hp-twinkle ${3.5 + s.delay}s ease-in-out ${s.delay}s infinite` }} />
        ))}
      </div>

      {/* The tower stands in the sea on the right, and the words start level with its lamp. */}
      <div className="relative h-[21rem]">
        <div className="absolute bottom-0 left-[80%] h-full -translate-x-1/2" style={{ aspectRatio: "1 / 2" }}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[90vmax] w-[130vmax] origin-left"
            style={{
              left: `${pharosLight.x * 100}%`,
              top: `${pharosLight.y * 100}%`,
              marginTop: "-45vmax",
              transform: "rotate(var(--beam)) scale(var(--reach))",
              opacity: "var(--light)",
              clipPath: "polygon(0 49.5%, 100% 37%, 100% 63%, 0 50.5%)",
              background: "linear-gradient(90deg, color-mix(in srgb, var(--color-gold-167) 60%, transparent) 0%, color-mix(in srgb, var(--color-gold-225) 26%, transparent) 12%, color-mix(in srgb, var(--color-gold-225) 12%, transparent) 35%, transparent 75%)",
            }}
          />
          <Pharos night light="var(--light)" tower={stone("var(--color-ocean-525)")} shade={stone("var(--color-ocean-659)")} className="relative h-full w-full" />
          <span ref={lampRef} aria-hidden="true" className="absolute h-0 w-0" style={{ left: `${pharosLight.x * 100}%`, top: `${pharosLight.y * 100}%` }} />
        </div>

        <p className="absolute left-0 top-[13%] z-10 text-[clamp(1.375rem,7.4vw,2rem)] font-semibold leading-[1.16] tracking-[-0.03em] text-gold-100">
          {pharosLines.map((lines, s) => (
            <span key={s} className={`block ${s ? "mt-[0.6em]" : ""}`}>
              {lines.map((line, i) => (
                <span key={line} ref={(el) => { if (el) lineRefs.current[(s ? pharosLines[0].length : 0) + i] = el; }} className="block w-fit whitespace-nowrap">{line} </span>
              ))}
            </span>
          ))}
        </p>
      </div>

      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 overflow-hidden">
        {waves.map((fill, layer) => (
          <svg key={fill} viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute h-full w-[300%]" style={{ opacity: 0.45 + layer * 0.27, bottom: `${-layer * 16}%`, animation: `hp-wave ${22 - layer * 5}s linear infinite` }}>
            <path d="M0 30 Q 75 10 150 30 T 300 30 T 450 30 T 600 30 T 750 30 T 900 30 T 1050 30 T 1200 30 V 60 H 0 Z" fill={fill} />
          </svg>
        ))}
      </div>

      <a
        href={meetCta.href}
        className="pointer-events-none relative z-10 mt-12 flex h-12 items-center justify-center gap-2 rounded-xl bg-gold-180 text-[15px] font-semibold text-ocean-931 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white group-data-[lit]:pointer-events-auto"
        style={{ opacity: "var(--cta)" }}
      >
        {meetCta.label} <FiArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  );
};

export default PhonePharos;
