/** A small seeded generator (mulberry32), so the same seed always gives the same data. */

const SEED_STEP = 0x6d2b79f5;
const TWO_TO_THE_32 = 4294967296;
const ODD_FORCE = 1;
const MIX_FORCE = 61;
const SHIFT_HIGH = 15;
const SHIFT_MID = 7;
const SHIFT_LOW = 14;

export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + SEED_STEP) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> SHIFT_HIGH), t | ODD_FORCE);
    t ^= t + Math.imul(t ^ (t >>> SHIFT_MID), t | MIX_FORCE);
    return ((t ^ (t >>> SHIFT_LOW)) >>> 0) / TWO_TO_THE_32;
  };
}
