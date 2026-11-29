/**
 * THE FILM'S SCROLL MAP — one place, shared by the page and the engine.
 *
 * 1. THE SERVICES ACTS ARE CUT (owner ruling, 29 Nov 2026).
 *    Phone visitors reported getting stuck between Partners and Work:
 *    the film spent about five screens on "Four services. One team."
 *    and the four service objects, right after the hero's services frame
 *    had already shown the same four services with what's included and
 *    links. The film now goes Partners -> Work -> Signature -> pass ->
 *    Finale. Every act constant in engine.ts stays as written: the map
 *    below simply never visits act space (CUT, CUT + SKIP) — Partners
 *    finishes fading out at CUT and the Work act is already arriving at
 *    CUT + SKIP, so the handover stays sequenced.
 *
 * 2. THE PARTNERS ACT IS HELD LONGER than the rest (PRT_EXTRA), so an
 *    ordinary scroll does not sweep past the figures mid-count.
 *
 * 3. PHONES GET A SHORTER TRACK (PHONE_SCALE). Every act keeps its share;
 *    the whole film simply takes fewer swipes.
 *
 * 4. THE START PASS SITS INSIDE THE FILM — owner ruling.
 *    Order: Signature -> start pass (pick a day) -> Finale (type your name).
 *    The film is one pinned stage, so the pass can't simply be placed
 *    between two acts. Instead the film's scroll track grows by the pass's
 *    height plus one viewport, and the pass scrolls OVER the pinned stage
 *    like a curtain, painted with the stage's own gradient:
 *      entry   — the pass rises over Signature; the film holds at HOLD_A
 *      covered — the film jumps to HOLD_B underneath, where nobody sees
 *                the particles reform into the name
 *      exit    — the pass leaves upward and uncovers the Finale, held at
 *                HOLD_B, then the film carries on to its end.
 *
 * Kept out of engine.ts so the page can lay the track out before the
 * lazy engine chunk arrives.
 */

/** Signature is fully on screen here (it starts leaving at .82). */
export const HOLD_A = 0.815;
/** The finale has arrived and the name has formed (morph ends .865). */
export const HOLD_B = 0.87;

/** Partners are fully faded out here (act space). */
export const CUT = 0.1055;
/** Act space skipped after CUT: the services intro, the four service
    beats and their handover out. CUT + SKIP = .4305, where Work arrives. */
export const SKIP = 0.325;
/** Extra act length given to Partners. */
const PRT_EXTRA = 0.05;
/** Act-space length the film actually plays. */
const PLAYED = 1 - SKIP;
/** Viewports of scroll per act unit — what every act had before the cut
    (1570vh track = 14.7 viewports for 1.05 act units). */
const VH_PER_ACT = 14;
/** Phones scroll everything after Partners in fewer swipes. Partners
    keeps its full length at every width: it overlaps the hero's
    takeover by a fixed 200vh, and its figures need the time to count. */
const PHONE_SCALE = 0.8;

const scaleFor = (w: number) => (w < 820 ? PHONE_SCALE : 1);
/** Partners' scroll length, viewports. */
const PRT_VH = (0.1 + PRT_EXTRA) * VH_PER_ACT;
/** Everything after Partners, viewports. */
const restVh = (w: number) => (PLAYED - 0.1) * VH_PER_ACT * scaleFor(w);

/** Height of `.hf-film` in viewports, before the pass is added. */
export function filmVh(w: number): number {
  return 1 + PRT_VH + restVh(w);
}

/** Raw film progress 0..1 -> the act space every constant was written in. */
export function toActSpace(r: number, w: number): number {
  const x = r * (PRT_VH + restVh(w));
  const a = x <= PRT_VH ? (x / PRT_VH) * 0.1 : 0.1 + (x - PRT_VH) / (VH_PER_ACT * scaleFor(w));
  return a <= CUT ? a : a + SKIP;
}

/** Act-space value -> raw film progress (inverse of toActSpace). */
function rawOf(a: number, w: number): number {
  const n = a >= CUT + SKIP ? a - SKIP : Math.min(a, CUT);
  const x = n <= 0.1 ? (n / 0.1) * PRT_VH : PRT_VH + (n - 0.1) * VH_PER_ACT * scaleFor(w);
  return x / (PRT_VH + restVh(w));
}

export type HoldLayout = {
  ih: number;
  /** Film-only scroll length, px. */
  F: number;
  sA: number;
  sB: number;
  passH: number;
  /** Total height `.hf-film` must have, px. */
  filmH: number;
  /** The pass's top inside `.hf-film`, px. */
  passTop: number;
};

export function holdLayout(ih: number, passH: number, w: number): HoldLayout {
  const F = (filmVh(w) - 1) * ih;
  const sA = rawOf(HOLD_A, w) * F;
  const sB = rawOf(HOLD_B, w) * F;
  const len = passH + ih;
  const total = F + len - (sB - sA);
  return { ih, F, sA, sB, passH, filmH: total + ih, passTop: sA + ih };
}

/** Pixels scrolled into the film -> the film's raw progress, 0..1. */
export function holdRaw(s: number, L: HoldLayout): number {
  const { ih, sA, sB, passH, F } = L;
  let f: number;
  if (s <= sA) f = s;
  else if (s < sA + ih) f = sA; // entry: the pass rises over Signature
  else if (s < sA + passH + ih) f = sB; // covered, then exit over the Finale
  else f = sB + (s - sA - passH - ih);
  return Math.min(1, Math.max(0, f / F));
}
