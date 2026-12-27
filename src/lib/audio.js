/**
 * A typewriter, synthesised.
 *
 * Every sound here is generated at runtime — no samples, nothing to download.
 * A keystroke is built from four layers, the way the real thing makes noise:
 *
 *   1. the slap of the typebar against the platen  (short filtered noise)
 *   2. the ring of the frame around it             (a few damped partials)
 *   3. the thud of the carriage taking the blow    (a low sine)
 *   4. the typebar falling back                    (a quieter late click)
 *
 * Each letter keeps its own timbre: the filter centre is derived from the
 * character code, so "e" always sounds like "e" — with just enough random
 * drift that a fast run of them never sounds like a loop.
 */

let ctx = null;
let bus = null;
let noiseBuffer = null;

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ setup */

function buildNoise(context, seconds = 3) {
  const len = Math.floor(context.sampleRate * seconds);
  const buf = context.createBuffer(1, len, context.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

/** A small, dry room — just enough to stop the keys sounding like a buzzer. */
function buildImpulse(context, duration = 0.48, decay = 3.4) {
  const len = Math.floor(context.sampleRate * duration);
  const buf = context.createBuffer(2, len, context.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = buf.getChannelData(c);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (1 - t * 0.2);
    }
  }
  return buf;
}

export function initAudio() {
  if (ctx) {
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;

  ctx = new AC();

  const master = ctx.createGain();
  master.gain.value = 1;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 26;
  comp.ratio.value = 4.5;
  comp.attack.value = 0.002;
  comp.release.value = 0.14;

  const keys = ctx.createGain();
  keys.gain.value = 0.85;

  const ambience = ctx.createGain();
  ambience.gain.value = 0;

  const convolver = ctx.createConvolver();
  convolver.buffer = buildImpulse(ctx);
  const send = ctx.createGain();
  send.gain.value = 0.14;

  keys.connect(comp);
  keys.connect(send);
  send.connect(convolver);
  convolver.connect(comp);
  ambience.connect(comp);
  comp.connect(master);
  master.connect(ctx.destination);

  noiseBuffer = buildNoise(ctx);
  bus = { master, comp, keys, ambience };
  return ctx;
}

export function audioReady() {
  return !!ctx && ctx.state === 'running';
}

export function setKeyVolume(v) {
  if (bus) bus.keys.gain.value = clamp(v, 0, 1.6) * 0.85;
}

/* ------------------------------------------------------------ primitives */

function burst(at, opts = {}) {
  const {
    type = 'bandpass',
    freq = 2400,
    Q = 0.9,
    gain = 0.3,
    attack = 0.0009,
    decay = 0.03,
    rate = 1,
    dest = bus.keys,
  } = opts;

  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  src.playbackRate.value = rate;

  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = Q;

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);

  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(at, Math.random() * 2);
  src.stop(at + attack + decay + 0.03);
}

function partial(at, freq, opts = {}) {
  const {
    gain = 0.1,
    decay = 0.08,
    type = 'sine',
    attack = 0.0012,
    dest = bus.keys,
  } = opts;

  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);

  osc.connect(g);
  g.connect(dest);
  osc.start(at);
  osc.stop(at + attack + decay + 0.03);
}

/* ---------------------------------------------------------------- voices */

function voiceKey(at, seed, v) {
  // Each character sits in its own slot of the spectrum.
  const centre = 2180 + (seed % 19) * 78 + rnd(-110, 110);
  const swing = rnd(0.9, 1.12);

  burst(at, { freq: centre, Q: 0.85, gain: 0.46 * v, decay: rnd(0.021, 0.033), rate: swing });
  burst(at + 0.0012, { type: 'highpass', freq: 5400, gain: 0.14 * v, decay: 0.007 });

  partial(at, 194 + rnd(-9, 9), { gain: 0.14 * v, decay: 0.072 });
  partial(at, 452 + rnd(-20, 20), { gain: 0.095 * v, decay: 0.052 });
  partial(at, 1130 + rnd(-70, 70), { gain: 0.05 * v, decay: 0.032 });
  partial(at, 80, { gain: 0.1 * v, decay: 0.05, type: 'sine' });

  // typebar dropping back into the basket
  burst(at + rnd(0.03, 0.046), { freq: 3000, Q: 0.7, gain: 0.085 * v, decay: 0.013 });
}

function voiceSpace(at, v) {
  burst(at, { freq: rnd(1050, 1320), Q: 0.7, gain: 0.44 * v, decay: 0.05, rate: rnd(0.8, 0.95) });
  partial(at, 124 + rnd(-6, 6), { gain: 0.17 * v, decay: 0.1 });
  partial(at, 288 + rnd(-12, 12), { gain: 0.08 * v, decay: 0.07 });
  partial(at, 62, { gain: 0.14 * v, decay: 0.08 });
  burst(at + 0.052, { freq: 2200, Q: 0.6, gain: 0.07 * v, decay: 0.016 });
}

function voiceBackspace(at, v) {
  burst(at, { freq: rnd(3100, 3600), Q: 1.4, gain: 0.3 * v, decay: 0.016, rate: rnd(1.0, 1.2) });
  partial(at, 640 + rnd(-30, 30), { gain: 0.07 * v, decay: 0.028 });
  partial(at, 1480, { gain: 0.035 * v, decay: 0.02 });
}

/** The bell that warns the margin is close. Inharmonic partials, long tail. */
function voiceBell(at, v, level = 1) {
  const f0 = 1495 + rnd(-14, 14);
  const ratios = [1, 2.73, 5.38, 8.1];
  const gains = [0.2, 0.1, 0.05, 0.022];
  const decays = [1.15, 0.78, 0.44, 0.26];
  for (let i = 0; i < ratios.length; i++) {
    partial(at, f0 * ratios[i], {
      gain: gains[i] * v * level,
      decay: decays[i],
      attack: 0.0025,
    });
  }
  burst(at, { type: 'highpass', freq: 6500, gain: 0.055 * v * level, decay: 0.01 });
}

/** Enter: the bell, the carriage flying back, the platen turning. */
function voiceReturn(at, v) {
  voiceBell(at, v, 0.85);

  // carriage sliding home
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.6;
  filter.frequency.setValueAtTime(760, at + 0.02);
  filter.frequency.exponentialRampToValueAtTime(2600, at + 0.15);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.16 * v, at + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
  src.connect(filter);
  filter.connect(g);
  g.connect(bus.keys);
  src.start(at + 0.02, Math.random() * 2);
  src.stop(at + 0.21);

  // carriage hitting the stop, platen clicking round
  burst(at + 0.165, { freq: 900, Q: 0.6, gain: 0.34 * v, decay: 0.055, rate: 0.8 });
  partial(at + 0.165, 96, { gain: 0.16 * v, decay: 0.1 });
  partial(at + 0.165, 232, { gain: 0.08 * v, decay: 0.07 });
  burst(at + 0.225, { freq: 2600, Q: 1.1, gain: 0.08 * v, decay: 0.014 });
}

/** Refused keystroke — the key that will not travel. */
function voiceJam(at, v) {
  burst(at, { type: 'lowpass', freq: 420, Q: 0.6, gain: 0.3 * v, decay: 0.045, rate: 0.7 });
  partial(at, 72, { gain: 0.13 * v, decay: 0.07 });
}

const VOICES = {
  key: voiceKey,
  space: (at, seed, v) => voiceSpace(at, v),
  backspace: (at, seed, v) => voiceBackspace(at, v),
  return: (at, seed, v) => voiceReturn(at, v),
  bell: (at, seed, v) => voiceBell(at, v, 0.7),
  jam: (at, seed, v) => voiceJam(at, v),
};

let lastAt = 0;

export function playSound(kind, seed = 0, volume = 1) {
  if (!ctx || !bus || ctx.state !== 'running') return;
  const voice = VOICES[kind];
  if (!voice) return;

  // Never stack two hits on the exact same sample — it doubles the level.
  const at = Math.max(ctx.currentTime + 0.0008, lastAt + 0.004);
  lastAt = at;

  const v = clamp(volume, 0, 1.4) * rnd(0.9, 1.08);
  try {
    voice(at, seed, v);
  } catch {
    /* an exhausted audio graph should never break typing */
  }
}

/* -------------------------------------------------------------- ambience */

let ambienceNodes = null;

function stopAmbience() {
  if (ambienceNodes) {
    const { sources, gain } = ambienceNodes;
    const now = ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      sources.forEach((s) => s.stop(now + 0.5));
    } catch {
      /* already stopped */
    }
    ambienceNodes = null;
  }
}

const AMBIENCE_FILES = {
  rain: '/sounds/rain.mp3',
  fire: '/sounds/fire.mp3',
  wind: '/sounds/wind.mp3',
};
const bufferCache = {};
let ambienceToken = 0;

function loadBuffer(kind) {
  if (!bufferCache[kind]) {
    bufferCache[kind] = fetch(AMBIENCE_FILES[kind])
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .catch((err) => {
        delete bufferCache[kind];
        throw err;
      });
  }
  return bufferCache[kind];
}

export async function setAmbience(kind, level = 0.5) {
  if (!ctx || !bus) return;
  const token = ++ambienceToken;
  stopAmbience();
  if (!kind || kind === 'none' || !AMBIENCE_FILES[kind]) {
    bus.ambience.gain.value = 0;
    return;
  }

  let buffer;
  try {
    buffer = await loadBuffer(kind);
  } catch {
    return;
  }
  // the choice changed (or audio was shut down) while the file was loading
  if (token !== ambienceToken || !ctx) return;

  const out = ctx.createGain();
  out.gain.value = 0.0001;
  out.connect(bus.ambience);
  bus.ambience.gain.value = 1;

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.connect(out);
  src.start();

  ambienceNodes = { sources: [src], gain: out };
  const now = ctx.currentTime;
  out.gain.setValueAtTime(0.0001, now);
  out.gain.linearRampToValueAtTime(clamp(level, 0, 1) * 0.42, now + 1.4);
}

export function setAmbienceLevel(level) {
  if (!ctx || !ambienceNodes) return;
  const now = ctx.currentTime;
  ambienceNodes.gain.gain.cancelScheduledValues(now);
  ambienceNodes.gain.gain.linearRampToValueAtTime(
    Math.max(0.0001, clamp(level, 0, 1) * 0.42),
    now + 0.25,
  );
}

export function suspendAudio() {
  ambienceToken++;
  stopAmbience();
  if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
}
