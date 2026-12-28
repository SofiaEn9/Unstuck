import type { IconName } from "./icons";

export type SoundType = "rain" | "waves" | "wind" | "fire" | "brown" | "chords";
export const sounds: { name: string; hint: string; type: SoundType; icon: IconName }[] = [
 { name: "Soft Rain", hint: "Steady rain and light drops", type: "rain", icon: "rain" },
 { name: "Ocean Waves", hint: "Waves breaking and drawing back", type: "waves", icon: "waves" },
 { name: "Gentle Wind", hint: "Airy gusts that come and go", type: "wind", icon: "wind" },
 { name: "Fireplace", hint: "Low warmth and soft crackle", type: "fire", icon: "fire" },
 { name: "Brown Noise", hint: "Deep and even, masks chatter", type: "brown", icon: "noise" },
 { name: "Warm Chords", hint: "Mellow tones, slowly shifting", type: "chords", icon: "music" },
];

export type PlayingSound = { setVolume: (level: number) => void; stop: () => void };

// Hearing is not linear, so a curve makes the slider feel even.
const toGain = (level: number) => Math.pow(level / 100, 1.6);

type Fill = (data: Float32Array, rate: number) => void;

const pink: Fill = data => {
 let a = 0, b = 0, c = 0;
 for (let i = 0; i < data.length; i++) {
  const white = Math.random() * 2 - 1;
  a = .99765 * a + white * .099046;
  b = .963 * b + white * .2965164;
  c = .57 * c + white * 1.0526913;
  data[i] = (a + b + c + white * .1848) * .16;
 }
};
const brown: Fill = data => {
 let last = 0;
 for (let i = 0; i < data.length; i++) {
  last = (last + .02 * (Math.random() * 2 - 1)) / 1.02;
  data[i] = last * 3.2;
 }
};
// Short sounds scattered at random. They wrap around the end, so the loop has no gap.
function scatter(data: Float32Array, rate: number, perSecond: number, add: (put: (offset: number, value: number) => void) => void) {
 const count = Math.round(data.length / rate * perSecond);
 for (let n = 0; n < count; n++) {
  const start = Math.floor(Math.random() * data.length);
  add((offset, value) => { data[(start + offset) % data.length] += value; });
 }
}
const drops: Fill = (data, rate) => scatter(data, rate, 26, put => {
 const pitch = 1100 + Math.random() * 2600, level = Math.pow(Math.random(), 3) * .3, length = rate * .03;
 for (let i = 0; i < length; i++) put(i, Math.sin(2 * Math.PI * pitch * i / rate) * Math.min(1, i / (rate * .001)) * Math.exp(-i / (rate * .005)) * level);
});
const crackle: Fill = (data, rate) => scatter(data, rate, 9, put => {
 const level = Math.pow(Math.random(), 3) * .8, decay = rate * (.001 + Math.random() * .006);
 for (let i = 0; i < decay * 6; i++) put(i, (Math.random() * 2 - 1) * Math.exp(-i / decay) * level);
});

// Four waves in each loop, unevenly spaced and sized: [start in seconds, size].
const surfSeconds = 38;
const surf = [[0, 1], [8.5, .7], [18, .9], [28.5, .6]];
// How strong the waves are at each moment, from a rise, the break, then a fall.
const breakers = (rise: number, peak: number, fall: number) => (time: number) => surf.reduce((sum, [start, size]) => {
 const since = (time - start + surfSeconds) % surfSeconds;
 return sum + size * (since < peak ? Math.pow(Math.max(0, since - peak + rise) / rise, 2) : Math.exp(-(since - peak) / fall));
}, 0);
const shaped = (fill: Fill, strength: (time: number) => number): Fill => (data, rate) => {
 fill(data, rate);
 // Working out the strength is slow, so do it now and then and glide in between.
 const step = 512;
 let from = strength(0);
 for (let start = 0; start < data.length; start += step) {
  const to = strength((start + step) / rate), end = Math.min(step, data.length - start);
  for (let i = 0; i < end; i++) data[start + i] *= from + (to - from) * i / step;
  from = to;
 }
};
// A stereo loop. The end is blended into the start so the repeat is not heard.
function loop(context: BaseAudioContext, seconds: number, fill: Fill) {
 const rate = context.sampleRate, length = Math.floor(seconds * rate), fade = Math.floor(rate * .5);
 const buffer = context.createBuffer(2, length, rate);
 for (let channel = 0; channel < 2; channel++) {
  const raw = new Float32Array(length + fade);
  fill(raw, rate);
  const out = buffer.getChannelData(channel);
  out.set(raw.subarray(0, length));
  for (let i = 0; i < fade; i++) out[i] = raw[i] * Math.sqrt(i / fade) + raw[length + i] * Math.sqrt(1 - i / fade);
 }
 const source = context.createBufferSource();
 source.buffer = buffer;
 source.loop = true;
 return source;
}

function build(context: BaseAudioContext, type: SoundType, output: AudioNode) {
 const sources: AudioScheduledSourceNode[] = [];
 const play = <T extends AudioScheduledSourceNode>(source: T) => { sources.push(source); source.start(); return source; };
 const filter = (kind: BiquadFilterType, frequency: number, q = .5) => {
  const node = context.createBiquadFilter();
  node.type = kind; node.frequency.value = frequency; node.Q.value = q;
  return node;
 };
 const gain = (value: number) => { const node = context.createGain(); node.gain.value = value; return node; };
 // Slowly moves a setting up and down by `amount`.
 const drift = (target: AudioParam, seconds: number, amount: number) => {
  const wave = context.createOscillator(), depth = gain(amount);
  wave.frequency.value = 1 / seconds;
  wave.connect(depth).connect(target);
  play(wave);
 };

 if (type === "rain") {
  const level = gain(.62);
  play(loop(context, 11, pink)).connect(filter("highpass", 350)).connect(filter("lowpass", 5200)).connect(level).connect(output);
  drift(level.gain, 19, .08);
  play(loop(context, 17, drops)).connect(gain(.55)).connect(output);
 } else if (type === "waves") {
  // Each wave is a deep swell, a bright crash, then foam drawing back over sand.
  play(loop(context, surfSeconds, shaped(brown, breakers(3, 3, 1.4)))).connect(filter("lowpass", 260)).connect(gain(1.25)).connect(output);
  play(loop(context, surfSeconds, shaped(pink, breakers(1.1, 3.1, .9)))).connect(filter("lowpass", 2200)).connect(gain(.85)).connect(output);
  play(loop(context, surfSeconds, shaped(pink, breakers(.7, 3.7, 2.1)))).connect(filter("highpass", 2400)).connect(gain(1.05)).connect(output);
  play(loop(context, 9, brown)).connect(filter("lowpass", 180)).connect(gain(.18)).connect(output);
 } else if (type === "wind") {
  for (const [period, frequency, volume] of [[13, 380, 1.45], [23, 720, .76]]) {
   const tone = filter("bandpass", frequency, .9), level = gain(volume * .6);
   play(loop(context, 12, pink)).connect(tone).connect(level).connect(output);
   drift(tone.frequency, period, frequency * .35);
   drift(level.gain, period * .7, volume * .35);
  }
 } else if (type === "fire") {
  const level = gain(.7);
  play(loop(context, 10, brown)).connect(filter("lowpass", 320)).connect(level).connect(output);
  drift(level.gain, 7, .12);
  play(loop(context, 19, crackle)).connect(filter("highpass", 500)).connect(filter("lowpass", 5000)).connect(gain(.6)).connect(output);
 } else if (type === "brown") {
  play(loop(context, 12, brown)).connect(filter("lowpass", 600)).connect(gain(.75)).connect(output);
 } else {
  const tone = filter("lowpass", 900);
  tone.connect(output);
  // An open A major chord. Each note swells at its own pace.
  [110, 164.81, 220, 277.18, 329.63].forEach((frequency, index) => {
   const level = gain(.07), side = context.createStereoPanner();
   side.pan.value = [0, -.4, .4, -.6, .6][index];
   for (const detune of [-5, 5]) {
    const note = context.createOscillator();
    note.type = "triangle"; note.frequency.value = frequency; note.detune.value = detune;
    play(note).connect(level);
   }
   level.connect(side).connect(tone);
   drift(level.gain, 9 + index * 4, .05);
  });
 }
 return sources;
}

export function startSound(context: AudioContext, type: SoundType, volume: number): PlayingSound {
 const master = context.createGain();
 master.gain.value = 0;
 master.connect(context.destination);
 master.gain.setTargetAtTime(toGain(volume), context.currentTime, .5);
 const sources = build(context, type, master);
 return {
  setVolume(level) { master.gain.setTargetAtTime(toGain(level), context.currentTime, .05); },
  // Fades out, which also blends one sound into the next.
  stop() {
   master.gain.cancelScheduledValues(context.currentTime);
   master.gain.setTargetAtTime(0, context.currentTime, .2);
   sources[0].onended = () => master.disconnect();
   sources.forEach(source => source.stop(context.currentTime + 1.2));
  },
 };
}

// Two soft bell notes to mark the end of a countdown.
export function chime(context: AudioContext) {
 [523.25, 783.99].forEach((frequency, index) => {
  const start = context.currentTime + index * .35;
  [[1, .14], [2, .035]].forEach(([multiple, level]) => {
   const note = context.createOscillator(), gain = context.createGain();
   note.frequency.value = frequency * multiple;
   gain.gain.setValueAtTime(0, start);
   gain.gain.linearRampToValueAtTime(level, start + .015);
   gain.gain.exponentialRampToValueAtTime(.0001, start + 2.2 / multiple);
   note.connect(gain).connect(context.destination);
   note.onended = () => gain.disconnect();
   note.start(start);
   note.stop(start + 2.3);
  });
 });
}
