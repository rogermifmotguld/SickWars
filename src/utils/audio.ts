// Soft, slow Web Audio API synthesizer + calm Swedish voice read-aloud.
// Uses lower warm pentatonic tones with slow fade-in and long gentle decay.

const PENTATONIC_HZ = [
  196.0, // G3
  220.0, // A3
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0, // G4
  440.0, // A4
  523.25, // C5
];

let audioCtx: AudioContext | null = null;
let rainNode: AudioBufferSourceNode | null = null;
let rainGain: GainNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSoftNote(index = 0, enabled = true, volume = 0.085): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const freq = PENTATONIC_HZ[Math.abs(index) % PENTATONIC_HZ.length];
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  filter.type = 'lowpass';
  filter.frequency.value = 900;

  // Slow gentle attack and long peaceful fade-out
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.07);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 1.32);
}

export function playGentleTap(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(185, now);
  osc.frequency.exponentialRampToValueAtTime(138, now + 0.22);

  filter.type = 'lowpass';
  filter.frequency.value = 500;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.38);
}

export function playSoftChord(enabled = true): void {
  if (!enabled) return;
  const notes = [0, 2, 4, 5]; // Warm calm G3–C4–E4–G4 spread slowly
  notes.forEach((n, i) => {
    window.setTimeout(() => playSoftNote(n, enabled, 0.065), i * 260);
  });
}

export function playSoftRippleTone(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const idx = Math.floor(Math.random() * 5);
  const freq = PENTATONIC_HZ[idx];
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.99, now + 1.4);

  filter.type = 'lowpass';
  filter.frequency.value = 720;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 1.65);
}

export function setAmbientForestSound(active: boolean, volume: number): void {
  if (!active && !rainGain && !rainNode) {
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) return;

  if (!active) {
    if (rainGain) {
      const now = ctx.currentTime;
      rainGain.gain.cancelScheduledValues(now);
      rainGain.gain.setValueAtTime(Math.max(rainGain.gain.value, 0.0001), now);
      rainGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      const nodeToStop = rainNode;
      rainNode = null;
      rainGain = null;
      window.setTimeout(() => {
        try {
          nodeToStop?.stop();
        } catch {
          // ignore if already stopped
        }
      }, 850);
    }
    return;
  }

  const targetGain = Math.max(0.005, Math.min(0.12, volume * 0.1));

  if (rainNode && rainGain) {
    const now = ctx.currentTime;
    rainGain.gain.cancelScheduledValues(now);
    rainGain.gain.linearRampToValueAtTime(targetGain, now + 0.5);
    return;
  }

  // Gentle pink-ish noise buffer for calm forest breeze/rain
  const bufferSize = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
    b6 = white * 0.115926;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 1.2);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();

  rainNode = source;
  rainGain = gain;
}

let cachedSwedishVoice: SpeechSynthesisVoice | null = null;

function findSwedishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedSwedishVoice) return cachedSwedishVoice;
  const voices = window.speechSynthesis.getVoices();
  const sv = voices.find((v) => v.lang.toLowerCase().startsWith('sv'));
  if (sv) cachedSwedishVoice = sv;
  return sv ?? null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  findSwedishVoice();
  try {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      cachedSwedishVoice = null;
      findSwedishVoice();
    });
  } catch {
    // ignore older browsers
  }
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore speech cancel errors
  }
}

export function speakSwedish(text: string, enabled = true, rate = 0.78): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    if (synth.paused) {
      synth.resume();
    }
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'sv-SE';
    utterance.rate = rate;
    utterance.pitch = 0.96;
    utterance.volume = 0.92;

    const swedishVoice = findSwedishVoice();
    if (swedishVoice) {
      utterance.voice = swedishVoice;
    }

    synth.speak(utterance);
  } catch {
    // ignore if browser blocks TTS
  }
}
