import { dist, simulate, type Flight } from "./engine";
import { hues, type Hole, type Point } from "./holes";
type C = CanvasRenderingContext2D;
const tau = Math.PI * 2,
  mint = "#60ffd1";
function disk(
  c: C,
  x: number,
  y: number,
  r: number,
  fill: string | CanvasGradient,
) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = fill;
  c.fill();
}
function glow(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  disk(c, x, y, r, g);
}
function sparkle(c: C, x: number, y: number, r: number, color: string) {
  glow(c, x, y, r * 2, color + "55");
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - r);
  for (let i = 1; i <= 4; i++) {
    c.quadraticCurveTo(
      x,
      y,
      x + Math.sin((i * Math.PI) / 2) * r * 0.75,
      y - Math.cos((i * Math.PI) / 2) * r,
    );
  }
  c.fill();
}
function random() {
  let seed = 794;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
function sky(c: C, w: number, h: number, hue: number, menu: boolean) {
  const rnd = random(),
    s = Math.max(w, h);
  c.fillStyle = "#06091c";
  c.fillRect(0, 0, w, h);
  glow(c, w * 0.32, h * 0.45, s * 0.68, "#282057");
  glow(c, w * 0.92, h * 0.77, s * 0.55, "#103663");
  const cloud = document.createElement("canvas"),
    fog = cloud.getContext("2d")!;
  cloud.width = Math.ceil((w * 430) / s);
  cloud.height = Math.ceil((h * 430) / s);
  fog.scale(430 / s, 430 / s);
  fog.globalCompositeOperation = "lighter";
  for (let i = 0; i < 1800; i++) {
    const u = rnd(),
      x = u * w,
      y =
        (0.77 -
          u * 0.55 +
          0.18 * Math.sin(8 * u) +
          (rnd() + rnd() + rnd() - 1.5) * 0.36) *
        h;
    glow(
      fog,
      x,
      y,
      (0.009 + rnd() ** 4 * 0.18) * s,
      `hsla(${hue + 40 * Math.sin(7 * u)},88%,60%,${(menu ? 0.039 : 0.019) * rnd()})`,
    );
  }
  c.globalCompositeOperation = "lighter";
  c.filter = `blur(${Math.max(1, s / 430)}px)`;
  c.drawImage(cloud, 0, 0, w, h);
  c.filter = "none";
  c.globalCompositeOperation = "source-over";
  glow(c, w * 0.5, h * 0.45, s * 0.42, "#060922d9");
  for (let i = 0; i < (w * h) / 470; i++) {
    const x = rnd() * w,
      y = rnd() * h,
      r = 0.22 + rnd() ** 5 * 1.23;
    c.globalAlpha = 0.23 + rnd() * 0.76;
    if (r > 1.24) glow(c, x, y, r * 4, "#869bff96");
    disk(c, x, y, r, ["#fff", "#9eaaff", "#ffe4dc"][i % 3]);
  }
  c.globalAlpha = 1;
  const v = c.createRadialGradient(
    w / 2,
    h / 2,
    s * 0.28,
    w / 2,
    h / 2,
    Math.hypot(w, h) / 2,
  );
  v.addColorStop(0, "transparent");
  v.addColorStop(1, "#03051698");
  c.fillStyle = v;
  c.fillRect(0, 0, w, h);
}
function sphere(
  c: C,
  x: number,
  y: number,
  r: number,
  h: number,
  ring = false,
  tilt = -0.38,
) {
  const rnd = random(),
    col = (l: number, a = 1) => `hsla(${h},95%,${l}%,${a})`;
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(r, r);
  glow(c, 0, 0, 1.48, col(62, 0.6));
  const rings = (front: boolean) => {
    c.save();
    c.scale(1, 0.218);
    for (const [radius, width, light, alpha] of [
      [1.4, 0.3, 67, 0.19],
      [1.53, 0.15, 76, 0.68],
      [1.61, 0.035, 87, 1],
      [1.7, 0.06, 70, 0.55],
      [1.82, 0.013, 80, 0.8],
      [1.95, 0.006, 81, 0.65],
      [1.29, 0.015, 80, 0.7],
    ]) {
      c.beginPath();
      c.arc(0, 0, radius, front ? 0 : Math.PI, front ? Math.PI : tau);
      c.lineWidth = width;
      c.strokeStyle = `hsla(${h + 24},100%,${light}%,${alpha})`;
      c.stroke();
    }
    c.restore();
  };
  if (ring) rings(false);
  c.save();
  disk(c, 0, 0, 1, col(54));
  c.clip();
  const g = c.createLinearGradient(0, -1, 0, 1);
  [84, 64, 54, 66, 53, 42, 58, 40, 26].forEach((v, i) =>
    g.addColorStop(i / 8, col(v)),
  );
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  for (let i = 0; i < 170; i++) {
    const t = rnd() * 2 - 1;
    c.beginPath();
    c.moveTo(-1.1, t);
    c.bezierCurveTo(
      -0.5,
      t + 0.28 + rnd() * 0.09,
      0.65,
      t + 0.24,
      1.1,
      t - 0.06,
    );
    c.strokeStyle = `hsla(${h + 32 * rnd()},100%,${rnd() > 0.45 ? 82 : 27}%,${rnd() * 0.18})`;
    c.lineWidth = 0.003 + 0.065 * rnd() ** 4;
    c.stroke();
  }
  const shade = c.createRadialGradient(0.48, -0.86, 0.05, 0.46, -0.82, 1.83);
  shade.addColorStop(0, "#fff3db55");
  shade.addColorStop(0.33, col(46, 0.08));
  shade.addColorStop(0.68, "#120c449c");
  shade.addColorStop(1, "#060824fa");
  disk(c, 0, 0, 1, shade);
  const rim = c.createRadialGradient(0, 0, 0.83, 0, 0, 1);
  rim.addColorStop(0, "transparent");
  rim.addColorStop(0.86, col(73, 0.26));
  rim.addColorStop(1, col(90, 0.94));
  disk(c, 0, 0, 1, rim);
  c.restore();
  if (ring) rings(true);
  c.restore();
}
function golf(c: C, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  glow(c, 0, 0, 2.1, "#bfefffaa");
  const g = c.createRadialGradient(0.3, -0.58, 0.15, 0, 0, 1.1);
  g.addColorStop(0, "white");
  g.addColorStop(0.57, "#eef6ff");
  g.addColorStop(0.89, "#9baee8");
  g.addColorStop(1, "#5363c7");
  disk(c, 0, 0, 1, g);
  for (let j = -6; j <= 6; j++)
    for (let i = -6; i <= 6; i++) {
      const a = (i + (j % 2) / 2) * 0.16,
        b = j * 0.15,
        d = 1 - a * a - b * b;
      if (d <= 0.04) continue;
      c.globalAlpha = Math.min(0.6, 0.27 + b * 0.25 - a * 0.12);
      disk(c, a, b + 0.022, 0.064 * Math.sqrt(d), "white");
      disk(c, a, b, 0.062 * Math.sqrt(d), "#4b599d");
    }
  c.restore();
}
function poster(c: C, w: number, h: number) {
  const mobile = w < h * 0.97,
    u = Math.min(w / 1.55, h),
    x = w * (mobile ? 0.125 : 0.215),
    y = h * (mobile ? 0.81 : 0.738),
    gx = w * (mobile ? 0.86 : 0.815),
    gy = h * (mobile ? 0.265 : 0.549),
    r = u * 0.049;
  sphere(
    c,
    w * 0.106,
    h * (mobile ? 0.266 : 0.397),
    u * (mobile ? 0.35 : 0.204),
    261,
    true,
    -0.39,
  );
  sphere(
    c,
    w * (mobile ? 0.78 : 0.809),
    h * (mobile ? 0.135 : 0.204),
    u * 0.071,
    19,
    false,
    0.33,
  );
  sphere(c, w * (mobile ? 0.94 : 0.929), h * 1.035, u * 0.25, 198, false, 0.41);
  if (!mobile) sphere(c, w * 0.656, h * 0.838, u * 0.031, 254);
  c.save();
  c.strokeStyle = "#d7eaffac";
  c.lineWidth = Math.max(1.8, u * 0.0036);
  c.setLineDash([u * 0.009, u * 0.016]);
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x, y);
  c.bezierCurveTo(w * 0.339, -0.024 * h, w * 0.69, 0.036 * h, gx, gy);
  c.stroke();
  c.restore();
  c.save();
  c.translate(gx, gy);
  c.scale(u, u);
  c.shadowColor = mint;
  c.shadowBlur = 16;
  const beam = c.createLinearGradient(0, -0.092, 0, 0);
  beam.addColorStop(0, "#49ffd000");
  beam.addColorStop(1, "#49ffd05e");
  c.fillStyle = beam;
  c.fillRect(-0.071, -0.092, 0.142, 0.092);
  c.lineWidth = 0.007;
  c.strokeStyle = mint;
  c.beginPath();
  c.ellipse(0, 0, 0.072, 0.019, 0, 0, tau);
  c.stroke();
  c.strokeStyle = "white";
  c.lineWidth = 0.003;
  c.stroke();
  c.shadowBlur = 0;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, -0.152);
  c.stroke();
  disk(c, 0, -0.152, 0.004, "white");
  c.fillStyle = mint;
  c.beginPath();
  c.moveTo(0, -0.148);
  c.bezierCurveTo(0.033, -0.158, 0.047, -0.123, 0.087, -0.13);
  c.bezierCurveTo(0.048, -0.084, 0.036, -0.113, 0, -0.091);
  c.fill();
  c.restore();
  c.save();
  c.translate(x, y);
  c.rotate(-0.88);
  c.scale(r, r);
  const tail = c.createLinearGradient(-7, 0, 0, 0);
  tail.addColorStop(0, "#3b9cff00");
  tail.addColorStop(0.75, "#6fdcff80");
  tail.addColorStop(1, "white");
  c.fillStyle = tail;
  c.beginPath();
  c.moveTo(-8, 0.73);
  c.lineTo(0, -0.85);
  c.lineTo(0, 0.9);
  c.fill();
  for (let i = 0; i < 15; i++) {
    c.strokeStyle = tail;
    c.lineWidth = 0.018 + (i % 3) * 0.01;
    c.beginPath();
    c.moveTo(-4 - (i % 5), (i - 7) * 0.18 + 0.7);
    c.lineTo(0, (i - 7) * 0.116);
    c.stroke();
  }
  c.restore();
  golf(c, x, y, r);
}
export function layout(w: number, h: number) {
  const vertical = h > w;
  return {
    vertical,
    scale: vertical
      ? Math.min(w / 510, (h - 150) / 800)
      : Math.min(w / 820, (h - Math.min(140, h * 0.24)) / 500),
  };
}
export type Frame = {
  flight: Flight | null;
  step: number;
  burst: number;
  aim: { angle: number; power: number } | null;
  reduced: boolean;
};
export function renderer(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!,
    cache = document.createElement("canvas"),
    bg = cache.getContext("2d")!;
  let key = "";
  return (
    time: number,
    hole: Hole,
    index: number,
    state: Frame,
    menu: boolean,
  ) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(2, devicePixelRatio),
      { scale, vertical } = layout(w, h),
      id = [w, h, dpr, menu ? "menu" : index].join(":");
    const field = (ctx: C) => {
      ctx.translate(w / 2, h / 2);
      if (vertical) ctx.rotate(-Math.PI / 2);
      ctx.scale(scale, scale);
      ctx.translate(-400, -250);
    };
    if (key !== id) {
      key = id;
      canvas.width = cache.width = Math.round(w * dpr);
      canvas.height = cache.height = Math.round(h * dpr);
      bg.scale(dpr, dpr);
      sky(bg, w, h, menu ? 251 : hues[Math.floor(index / 9)], menu);
      if (menu) poster(bg, w, h);
      else {
        field(bg);
        for (const p of hole.planets) {
          if (p.mass)
            for (let i = 1; i <= 3; i++) {
              bg.beginPath();
              bg.arc(p.x, p.y, p.r + i * 22, 0, tau);
              bg.strokeStyle = `hsla(${p.hue},100%,80%,${0.29 / i})`;
              bg.lineWidth = 1.6;
              bg.stroke();
            }
          sphere(bg, p.x, p.y, p.r, p.hue, p.ring);
        }
      }
    }
    const { flight, burst, step, aim, reduced } = state,
      t = reduced ? 0 : time / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!reduced && burst > 0 && burst < 0.25 && flight?.outcome === "crash")
      c.translate(Math.sin(t * 135) * 3, Math.cos(t * 118) * 3);
    c.drawImage(cache, 0, 0, w, h);
    const rnd = random();
    for (let i = 0; i < 35; i++) {
      c.globalAlpha = 0.62 + 0.36 * Math.sin(t * 2 + i);
      sparkle(
        c,
        rnd() * w,
        rnd() * h,
        2 + rnd() * 6,
        i % 3 ? "#ebebff" : "#8dcaff",
      );
    }
    c.globalAlpha = 1;
    if (menu) return;
    field(c);
    const { start, goal, r } = hole,
      path = flight?.path ?? [start],
      n = Math.floor(step),
      ball = path[n] ?? path[path.length - 1],
      sink = flight?.outcome === "sink",
      flash = sink && burst > 0;
    c.shadowColor = mint;
    c.shadowBlur = 16;
    c.lineWidth = 5;
    c.strokeStyle = mint;
    c.beginPath();
    c.arc(goal.x, goal.y, r + Math.sin(t * 3) * 1.6, 0, tau);
    c.stroke();
    c.shadowBlur = 0;
    glow(c, goal.x, goal.y, r * 2, flash ? "white" : "#32ffc764");
    disk(c, goal.x, goal.y, 4, mint);
    if (aim) {
      const { angle, power } = aim;
      simulate(hole, angle, power, 30).path.forEach((p, i) => {
        if (i % 3 === 0) disk(c, p.x, p.y, 3.4, "#ffffffda");
      });
      c.save();
      c.translate(start.x, start.y);
      c.rotate(angle);
      const len = 26 + power * 75;
      c.fillStyle = mint;
      c.fillRect(0, -2, len, 4);
      c.beginPath();
      c.moveTo(len + 13, 0);
      c.lineTo(len - 3, -9);
      c.lineTo(len - 3, 9);
      c.fill();
      c.restore();
    }
    const near = dist(ball, goal) < r * 1.5;
    for (let i = 1; i <= 28 && i <= n; i++) {
      const p = path[n - i];
      c.globalAlpha = (1 - i / 29) * Math.max(0, 1 - burst * 4);
      disk(c, p.x, p.y, 7 - i * 0.21, near ? "white" : "#91caff");
    }
    c.globalAlpha = 1;
    if (!burst) {
      const next = path[n + 1] ?? ball,
        f = step - n,
        x = ball.x + (next.x - ball.x) * f,
        y = ball.y + (next.y - ball.y) * f;
      glow(c, x, y, 32, "#96ceff");
      disk(c, x, y, 9, "white");
      if (!flight) {
        c.beginPath();
        c.arc(x, y, 17 + Math.sin(t * 4) * 2, 0, tau);
        c.strokeStyle = "#ffffff85";
        c.lineWidth = 1.6;
        c.stroke();
      }
    } else if (flight) {
      const p: Point = sink ? goal : ball;
      if (sink) {
        disk(
          c,
          goal.x + (ball.x - goal.x) * Math.max(0, 1 - 5 * burst),
          goal.y + (ball.y - goal.y) * Math.max(0, 1 - 5 * burst),
          Math.max(0, 9 - 32 * burst),
          "white",
        );
      }
      if (!reduced)
        for (let i = 0; i < 42; i++) {
          const a = rnd() * tau,
            d = (60 + 200 * rnd()) * burst;
          c.globalAlpha = Math.max(0, 1 - burst * 1.75);
          disk(
            c,
            p.x + Math.cos(a) * d + (sink && vertical ? 160 * burst : 0),
            p.y + Math.sin(a) * d - (sink && !vertical ? 160 * burst : 0),
            1 + rnd() * 4,
            `hsl(${flight.hue},95%,77%)`,
          );
        }
      c.globalAlpha = 1;
    }
  };
}
