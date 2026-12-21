import type { Hole, Point } from "./holes";
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export type Flight = {
  path: Point[];
  outcome: "sink" | "crash" | "lost" | "orbit";
  hue: number;
};
export function simulate(
  h: Hole,
  angle: number,
  power: number,
  limit = 540,
): Flight {
  let { x, y } = h.start,
    vx = Math.cos(angle) * power * 760,
    vy = Math.sin(angle) * power * 760;
  const path = [h.start];
  for (let frame = 0; frame < limit; frame++) {
    for (const p of h.planets) {
      const dx = p.x - x,
        dy = p.y - y,
        d2 = dx * dx + dy * dy,
        k = p.mass / (Math.max(400, d2) * Math.sqrt(d2) * 60);
      vx += dx * k;
      vy += dy * k;
    }
    x += vx / 60;
    y += vy / 60;
    path.push({ x, y });
    if (dist({ x, y }, h.goal) <= h.r)
      return { path, outcome: "sink", hue: 158 };
    for (const p of h.planets)
      if (dist({ x, y }, p) < p.r + 8)
        return { path, outcome: "crash", hue: p.hue };
    if (x < 0 || x > 800 || y < 0 || y > 500)
      return { path, outcome: "lost", hue: 213 };
  }
  return { path, outcome: "orbit", hue: 260 };
}
