import { useEffect, useRef, useState } from "react";
import "./live.css";

/**
 * THE FOUR SERVICES, WORKING — owner rulings, 29 Nov 2026.
 *
 * The services frame used to end on four particle drawings. Now the
 * drawings dissolve into four small working products, one per column,
 * each looping what it does:
 *   Websites       a light browser: a clinic's site scrolls, the visitor
 *                  clicks "Book a visit", a confirmation slides in
 *   Web Apps       a light app window: an order moves New -> Packing ->
 *                  Out for delivery and the day's count ticks up
 *   AI Automation  a tablet: a message lands, the agent reads it, drafts
 *                  a reply, checks the calendar, then waits for your OK
 *   Marketing      a phone: a "near me" search, the business climbs to
 *                  the top of the map results, then a call comes in
 *
 * Owner direction: light screens (the page is navy, so dark mocks
 * vanished), each a different device, and designs of their own rather
 * than /services' mocks. Everything is HTML and CSS keyframes, so it is
 * sharp at any size and cheap on phones.
 *
 * Timing: one 9s loop per device. The loop plays only while the frame is
 * the beat on screen (the engine marks it `data-on="1"`) and restarts
 * from the top each time it arrives. Reduced motion shows a finished
 * frame. The engine fades the particle drawings out and these in through
 * `--live` on the stage; with no WebGL the variable is never set and the
 * mocks simply show.
 *
 * Decorative: every service is a heading in the column beside it.
 */

const fit = (el: HTMLElement, w: number, h: number) =>
  el.style.setProperty("--fit", Math.min(el.clientWidth / w, el.clientHeight / h).toFixed(4));

/* ── websites: a clinic's site, scrolled and booked ─────────────────── */
function Site() {
  return (
    <div className="lv-dev lv-browser" data-w="440" data-h="320">
      <div className="lv-bar">
        <i /><i /><i />
        <span className="lv-url"><em />harbourdental.ca</span>
      </div>
      <div className="lv-vp">
        <div className="lv-scroll">
          <nav className="lv-nav">
            <b><i />Harbour Dental</b>
            <span>Care</span><span>Team</span><span className="lv-navbtn">Book</span>
          </nav>
          <section className="lv-hero">
            <div>
              <small>Family dentistry · Etobicoke</small>
              <h4>Smiles, on your schedule.</h4>
              <span className="lv-cta">Book a visit</span>
            </div>
            <div className="lv-photo"><i /><i /></div>
          </section>
          <section className="lv-cards">
            <div><i style={{ background: "#F9AF97" }} />Check-ups</div>
            <div><i style={{ background: "#D5818C" }} />Whitening</div>
            <div><i style={{ background: "#9874E8" }} />Implants</div>
          </section>
          <section className="lv-review">
            <span>★★★★★</span>
            <p>&ldquo;Booked in two minutes. In and out by ten.&rdquo;</p>
          </section>
        </div>
        <span className="lv-cursor" />
        <div className="lv-toast"><i>✓</i>Booked · Thu 10:30</div>
      </div>
    </div>
  );
}

/* ── web apps: today's orders, moving through the board ─────────────── */
function App() {
  return (
    <div className="lv-dev lv-app" data-w="440" data-h="320">
      <aside className="lv-side">
        <b>FM</b>
        <i className="on" /><i /><i /><i />
      </aside>
      <div className="lv-main">
        <header className="lv-top">
          <div>
            <small>Fresh Market</small>
            <h4>Orders today</h4>
          </div>
          <div className="lv-kpi">
            <span className="lv-n lv-n1">48</span>
            <span className="lv-n lv-n2">49</span>
          </div>
        </header>
        <div className="lv-board">
          {["New", "Packing", "Out for delivery"].map((c, i) => (
            <div className="lv-col" key={c}>
              <small>{c}<em>{i === 0 ? 3 : i === 1 ? 2 : 4}</em></small>
              <div className="lv-card"><i /><span /><span /></div>
              {i !== 1 && <div className="lv-card"><i /><span /><span /></div>}
            </div>
          ))}
          <div className="lv-mover">
            <i />
            <b>#1042 · Patel</b>
            <span>6 items</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── ai automation: a tablet, the agent working a message ───────────── */
function Agent() {
  const steps = ["Read the message", "Drafted a reply", "Checked the calendar", "Waiting for your OK"];
  return (
    <div className="lv-dev lv-tablet" data-w="420" data-h="310">
      <div className="lv-screen">
        <div className="lv-inbox">
          <small>Inbox</small>
          <div className="lv-mail">
            <b>Maria Lopez</b>
            <p>Can you quote a basement reno? Free Saturday.</p>
          </div>
          <div className="lv-reply">
            <small>Draft</small>
            <p>Hi Maria, happy to. Saturday 11:00 works for a walkthrough.</p>
            <span className="lv-ok">Approve &amp; send</span>
          </div>
        </div>
        <div className="lv-steps">
          <small>Agent</small>
          {steps.map((s, i) => (
            <div className={`lv-step lv-step${i + 1}`} key={s}>
              <i />
              {s}
            </div>
          ))}
          <div className="lv-done"><i>✓</i>Sent · logged in the CRM</div>
        </div>
      </div>
    </div>
  );
}

/* ── marketing: a "near me" search, climbing to the top ─────────────── */
function Local() {
  return (
    <div className="lv-dev lv-phone" data-w="230" data-h="420">
      <div className="lv-notch" />
      <div className="lv-ps">
        <div className="lv-search">dentist near me</div>
        <div className="lv-map">
          <i className="lv-pin lv-pin1" />
          <i className="lv-pin lv-pin2" />
          <i className="lv-pin lv-pin3" />
          <i className="lv-pin lv-us" />
        </div>
        <div className="lv-list">
          <div className="lv-res lv-r1"><b>Lakeview Dental</b><span>★★★★☆ · 1.2 km</span></div>
          <div className="lv-res lv-r2"><b>Queen St. Smiles</b><span>★★★★☆ · 2.0 km</span></div>
          <div className="lv-res lv-me"><b>Harbour Dental</b><span>★★★★★ · Open now</span><em>Call</em></div>
        </div>
        <div className="lv-call"><i>✆</i><b>Incoming call</b><span>from Google Maps</span></div>
      </div>
    </div>
  );
}

const DEVICES = [Site, App, Agent, Local];

/** One column's working product. `index` picks the service, 0..3. */
export default function LiveMocks({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [on, setOn] = useState(false);
  const [run, setRun] = useState(0);

  /* Fit the device's design size into this column's box. */
  useEffect(function fitBox() {
    const el = ref.current;
    const dev = el?.querySelector<HTMLElement>(".lv-dev");
    if (!el || !dev) return;
    const w = +(dev.dataset.w || 440);
    const h = +(dev.dataset.h || 320);
    const apply = () => el.clientWidth && el.clientHeight && fit(el, w, h);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Play only while the services frame is the beat on screen; each
     arrival restarts the loop from the top (a new `run` remounts it). */
  useEffect(function watchBeat() {
    const beat = ref.current?.closest<HTMLElement>(".lp-beat");
    if (!beat) { setOn(true); return; }
    let was = false;
    const read = () => {
      const now = beat.dataset.on === "1" && !document.hidden;
      if (now && !was) setRun((r) => r + 1);
      was = now;
      setOn(now);
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(beat, { attributes: true, attributeFilter: ["data-on"] });
    document.addEventListener("visibilitychange", read);
    return () => { mo.disconnect(); document.removeEventListener("visibilitychange", read); };
  }, []);

  const Device = DEVICES[index];
  return (
    <div
      className="lp-live"
      ref={ref}
      aria-hidden="true"
      data-play={on ? "1" : "0"}
      style={{ "--off": `${index * 0.35}s` } as React.CSSProperties}
    >
      <Device key={run} />
    </div>
  );
}
