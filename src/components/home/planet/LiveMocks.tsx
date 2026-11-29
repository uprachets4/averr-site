import { memo, useEffect, useRef, useState } from "react";
import { fieldsFor, type Fields } from "../../../data/servicesBuild";
import W2Site from "../../services/v2/mocks/W2Site";
import A1Dashboard from "../../services/v2/mocks/A1Dashboard";
import I2Agent from "../../services/v2/mocks/I2Agent";
import M1Local from "../../services/v2/mocks/M1Local";

/**
 * THE FOUR SERVICES, WORKING — owner ruling, 29 Nov 2026.
 *
 * The services frame used to end on four particle drawings. Now the
 * drawings dissolve into the real thing: the same mocks /services builds
 * (the site assembling itself, the dashboard filling in, the agent
 * running, the local listing climbing), each looping its build in its
 * own column. They are DOM, so they stay sharp at any size, and they
 * reuse /services' markup and stylesheet so the two pages cannot drift.
 *
 * The engine fades the particle drawings out and these in through
 * `--live` on the stage (0 -> 1 as the frame settles). With no WebGL
 * the variable is never set and the mocks simply show.
 *
 * Decorative: every service is a heading in the column beside it.
 */

/** Which /services mock plays in each column, and its device shape. */
const COLS: Array<{ slot: "w2" | "a1" | "i2" | "m1"; shape: string }> = [
  { slot: "w2", shape: "" },
  { slot: "a1", shape: "" },
  { slot: "i2", shape: " flowslot" },
  { slot: "m1", shape: " phoneslot" },
];

/** ms between build steps, how long the finished build holds, and the
    fade before it starts again. */
const STEP_MS = 1100;
const HOLD_MS = 3200;
const OUT_MS = 500;
/** Each column starts a little after the one to its left. */
const STAGGER_MS = 320;

function MockFor({ slot, f, steps }: { slot: string; f: Fields; steps: number }) {
  switch (slot) {
    case "w2": return <W2Site f={f} />;
    case "a1": return <A1Dashboard f={f} />;
    case "i2": return <I2Agent f={f} an={steps} />;
    case "m1": return <M1Local f={f} />;
    default: return null;
  }
}
const Mock = memo(MockFor);

function useLoop(on: boolean, delay: number, reduce: boolean) {
  const [step, setStep] = useState(reduce ? 4 : 0);
  const [shown, setShown] = useState(reduce);
  useEffect(
    function run() {
      if (reduce) { setStep(4); setShown(true); return; }
      if (!on) { setStep(0); setShown(false); return; }
      const timers: number[] = [];
      const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
      const cycle = (t0: number) => {
        at(t0, () => { setShown(true); setStep(1); });
        at(t0 + STEP_MS, () => setStep(2));
        at(t0 + STEP_MS * 2, () => setStep(3));
        at(t0 + STEP_MS * 3, () => setStep(4));
        const end = t0 + STEP_MS * 3 + HOLD_MS;
        at(end, () => setShown(false));
        at(end + OUT_MS, () => { setStep(0); cycle(120); });
      };
      cycle(delay);
      return () => timers.forEach(clearTimeout);
    },
    [on, delay, reduce],
  );
  return { step, shown };
}

function LiveMock({ slot, shape, f, on, delay, reduce }: {
  slot: string; shape: string; f: Fields; on: boolean; delay: number; reduce: boolean;
}) {
  const { step, shown } = useLoop(on, delay, reduce);
  const steps = [1, 2, 3, 4].filter((k) => step >= k).map((k) => ` s${k}`).join("");
  return (
    <div className={`slot${shape}${shown ? " on" : ""}${steps}`}>
      <div className="dev">
        <Mock slot={slot} f={f} steps={slot === "i2" ? step : 0} />
      </div>
    </div>
  );
}

/** One column's working mock. `index` picks the service, 0..3. */
export default function LiveMocks({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [on, setOn] = useState(false);
  const [reduce] = useState(
    () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const f = useRef(fieldsFor("", "reno")).current;

  /* Fit the 960x600 desktop, the 320x640 phone and the 560x640 flow
     into this column's box, the way /services fits its stage. */
  useEffect(function fit() {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      el.style.setProperty("--fit", Math.min(w / 960, h / 600).toFixed(4));
      el.style.setProperty("--fitp", Math.min(h / 640, w / 320).toFixed(4));
      el.style.setProperty("--fita", Math.min(w / 560, h / 640).toFixed(4));
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Play only while the services frame is the beat on screen: the engine
     marks its beat `data-on="1"`. Each pass starts from the first step. */
  useEffect(function watchBeat() {
    const beat = ref.current?.closest<HTMLElement>(".lp-beat");
    if (!beat) { setOn(true); return; }
    const read = () => setOn(beat.dataset.on === "1" && !document.hidden);
    read();
    const mo = new MutationObserver(read);
    mo.observe(beat, { attributes: true, attributeFilter: ["data-on"] });
    document.addEventListener("visibilitychange", read);
    return () => { mo.disconnect(); document.removeEventListener("visibilitychange", read); };
  }, []);

  const col = COLS[index];
  return (
    <div className="sv lp-live" ref={ref} aria-hidden="true">
      <div className="stage">
        <LiveMock
          slot={col.slot}
          shape={col.shape}
          f={f}
          on={on}
          delay={index * STAGGER_MS}
          reduce={reduce}
        />
      </div>
    </div>
  );
}
