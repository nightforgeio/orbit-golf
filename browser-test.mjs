process.env.AWS_EXECUTION_ENV ??= "AWS_Lambda_nodejs20.x";
const { default: chromium } = await import("@sparticuz/chromium");
import { chromium as pw } from "playwright";
import { execSync } from "node:child_process";
const shots = JSON.parse(execSync("npx tsx verify.ts").toString());
const b = await pw.launch({
  args: chromium.args,
  executablePath: await chromium.executablePath(),
});
try {
  const p = await b.newPage({ hasTouch: true, reducedMotion: "reduce" });
  p.setDefaultTimeout(9000);
  p.on("pageerror", (e) => process.stderr.write(String(e)));
  await p.goto("file://" + process.cwd() + "/dist/index.html");
  await p.setViewportSize({ width: 390, height: 844 });
  const tap = (name) => p.getByRole("button", { name, exact: true }).tap();
  for (const name of [
    "Settings",
    "Back",
    "How to Play",
    "Got it",
    "Hole Select",
    "Event Horizon",
    "Back",
    "Play",
    "Pause",
    "Restart Hole",
    "Pause",
    "Quit to Menu",
    "Continue",
  ])
    await tap(name);

  for (const [i, [a, power]] of shots.entries()) {
    await p
      .getByText("Hole " + String(i + 1).padStart(2, "0") + " / 36", {
        exact: true,
      })
      .waitFor();
    await p.waitForTimeout(300);
    const len = 390 * 0.34 * power;
    await p.evaluate(
      ([dx, dy]) => {
        const el = document.querySelector("canvas");
        for (const [type, clientX, clientY] of [
          ["pointerdown", 190, 450],
          ["pointermove", 190 + dx, 450 + dy],
          ["pointerup", 190 + dx, 450 + dy],
        ])
          el.dispatchEvent(
            new PointerEvent(type, {
              pointerId: 1,
              clientX,
              clientY,
              bubbles: true,
            }),
          );
      },
      [-Math.sin(a) * len, Math.cos(a) * len],
    );
    if (i % 9 === 8) {
      await tap("Results");
      if (i !== 35) await tap("Next Chapter");
    } else await tap("Next Hole");
    process.stdout.write(`${i + 1} `);
  }
  await tap("Share Result");
  await tap("Main Menu");
  await p.reload();
  await p.locator("footer").filter({ hasText: "108 / 108" }).waitFor();
  await tap("Play Again");
  await tap("Pause");
  await tap("Quit to Menu");
  await tap("Hole Select");
  await tap("Hole 36: Event Horizon");
} finally {
  await b.close();
}
