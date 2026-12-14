"use client";
/**
 * Optional ambient soundscape generated with the Web Audio API (no audio files, nothing autoplays).
 * A soft, slowly breathing pad + filtered air. Off by default; only starts after a user gesture.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let nodes: AudioScheduledSourceNode[] = [];

function build() {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.4;
  filter.connect(master);
  master.connect(ctx.destination);

  // pad: A2, E3, A3, C#4 with gentle detune
  [110, 164.81, 220, 277.18].forEach((f, i) => {
    const o = ctx!.createOscillator();
    o.type = i % 2 ? "triangle" : "sine";
    o.frequency.value = f;
    o.detune.value = (i - 1.5) * 4;
    const g = ctx!.createGain();
    g.gain.value = [0.32, 0.16, 0.12, 0.06][i];
    const lfo = ctx!.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.023;
    const lg = ctx!.createGain();
    lg.gain.value = g.gain.value * 0.5;
    lfo.connect(lg).connect(g.gain);
    o.connect(g).connect(filter);
    o.start();
    lfo.start();
    nodes.push(o, lfo);
  });

  // air: filtered noise
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  noise.loop = true;
  const nf = ctx.createBiquadFilter();
  nf.type = "bandpass";
  nf.frequency.value = 520;
  nf.Q.value = 0.6;
  const ng = ctx.createGain();
  ng.gain.value = 0.05;
  noise.connect(nf).connect(ng).connect(master);
  noise.start();
  nodes.push(noise);
}

export async function setSound(on: boolean) {
  if (on && !ctx) build();
  if (!ctx || !master) return;
  if (on && ctx.state === "suspended") await ctx.resume();
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(on ? 0.07 : 0, now + (on ? 2.4 : 0.8));
  if (!on) {
    window.setTimeout(() => {
      if (ctx && master && master.gain.value < 0.001) ctx.suspend();
    }, 900);
  }
}

export function disposeSound() {
  nodes.forEach((n) => { try { n.stop(); } catch { /* noop */ } });
  nodes = [];
  ctx?.close();
  ctx = null;
  master = null;
}
