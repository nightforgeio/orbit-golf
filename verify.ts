import { holes } from "./src/game/holes";
import { simulate } from "./src/game/engine";
const solutions = holes.map((h) => {
  for (let p = 100; p >= 15; p -= 5)
    for (let i = 0; i < 300; i++) {
      const angle = ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 360;
      if (simulate(h, angle, p / 100).outcome === "sink")
        return [angle, p / 100];
    }
  process.stderr.write("No solution: " + h.name + "\n");
  process.exitCode = 1;
  return null;
});
process.stdout.write(JSON.stringify(solutions));
