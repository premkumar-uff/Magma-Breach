let audioCtx = null;
let muted = false;

function getCtx() {
  if (muted) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playTone(freq, endFreq, duration, type = "sine", gain = 0.1) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  vol.gain.setValueAtTime(gain, now);
  vol.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export const Audio = {
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted: () => muted,
  cutter: () => playTone(220, 70, 0.18, "sawtooth", 0.11),
  cryo: () => playTone(620, 280, 0.2, "triangle", 0.11),
  flare: () => playTone(480, 920, 0.16, "sine", 0.1),
  switchOn: () => playTone(320, 640, 0.14, "square", 0.08),
  rescue: () => {
    playTone(523, 523, 0.12, "sine", 0.12);
    setTimeout(() => playTone(659, 659, 0.14, "sine", 0.12), 90);
    setTimeout(() => playTone(784, 784, 0.2, "sine", 0.12), 180);
  },
  empty: () => playTone(150, 110, 0.1, "square", 0.07),
  win: () => {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => playTone(f, f, 0.2, "triangle", 0.12), i * 100);
    });
  },
  lose: () => {
    [280, 220, 160].forEach((f, i) => {
      setTimeout(() => playTone(f, f * 0.85, 0.22, "sawtooth", 0.1), i * 120);
    });
  },
};
