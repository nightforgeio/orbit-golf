let ctx: AudioContext | undefined;
export function activate() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}
export function play(
  sound: "launch" | "crash" | "sink" | "tap" | "star",
  power = 1,
) {
  const c = ctx;
  if (!c) return;
  function tone(hz: number, end: number, length: number, delay = 0) {
    if (!c) return;
    const wave = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + delay;
    wave.type = sound === "crash" ? "triangle" : "sine";
    wave.frequency.setValueAtTime(hz, t);
    wave.frequency.exponentialRampToValueAtTime(end, t + length);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.001, t + length);
    wave.connect(g).connect(c.destination);
    wave.start(t);
    wave.stop(t + length);
  }
  if (sound === "tap") tone(600, 440, 0.07);
  if (sound === "launch") tone(220, 420 + power * 900, 0.32);
  if (sound === "crash") tone(150, 29, 0.35);
  if (sound === "sink") {
    tone(660, 660, 0.36);
    tone(988, 988, 0.46, 0.13);
  }
  if (sound === "star")
    for (let i = 0; i < power; i++)
      tone(880 + i * 220, 880 + i * 220, 0.27, i * 0.1);
}
