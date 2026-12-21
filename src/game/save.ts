export type Save = {
  scores: number[];
  run: number[];
  sound: boolean;
  unlocked: number;
  chapter: number;
  current: number;
  best: number;
  pending: boolean;
  started: boolean;
  strokes: number;
};
const key = "nightforge.orbit.1";
export function load(): Save {
  const initial: Save = {
    scores: Array(36).fill(0),
    run: Array(36).fill(0),
    sound: true,
    unlocked: 0,
    chapter: 0,
    current: 0,
    best: 0,
    pending: false,
    started: false,
    strokes: 0,
  };
  try {
    return { ...initial, ...JSON.parse(localStorage.getItem(key) || "{}") };
  } catch {
    return initial;
  }
}
export function store(data: Save) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* Storage may be disabled in private browsing. */
  }
}
export const stars = (n: number, par: number) =>
  !n ? 0 : n < par ? 3 : n === par ? 2 : 1;
