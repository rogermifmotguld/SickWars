// Soft Web Audio API synthesizer + optional calm Swedish voice read-aloud.
// Uses pentatonic intervals so every tap feels harmonious and never jarring.

const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

let audioCtx: AudioContext | null = null;
let rainNode: AudioBufferSourceNode | null = null;
let rainGain: GainNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSoftNote(index = 0, enabled = true, volume = 0.14): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const freq = PENTATONIC_HZ[Math.abs(index) % PENTATONIC_HZ.length];
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.6);
}

export function playGentleTap(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.14);
}

export function playSoftChord(enabled = true): void {
  if (!enabled) return;
  const notes = [0, 2, 4, 5]; // C4, E4, G4, A4 — warm gentle chord
  notes.forEach((n, i) => {
    window.setTimeout(() => playSoftNote(n, enabled, 0.09), i * 110);
  });
}

export function playSoftRippleTone(enabled = true): void {
  if (!enabled) return;
  const randomIdx = Math.floor(Math.random() * 6);
  playSoftNote(randomIdx, enabled, 0.075);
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
      rainGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      const nodeToStop = rainNode;
      rainNode = null;
      rainGain = null;
      window.setTimeout(() => {
        try {
          nodeToStop?.stop();
        } catch {
          // ignore if already stopped
        }
      }, 650);
    }
    return;
  }

  const targetGain = Math.max(0.005, Math.min(0.14, volume * 0.12));

  if (rainNode && rainGain) {
    const now = ctx.currentTime;
    rainGain.gain.cancelScheduledValues(now);
    rainGain.gain.linearRampToValueAtTime(targetGain, now + 0.35);
    return;
  }

  // Create gentle pink-ish noise buffer for calm forest breeze/rain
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
  filter.frequency.value = 620;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 0.9);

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

export function speakSwedish(text: string, enabled = true, rate = 0.86): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'sv-SE';
    utterance.rate = rate;
    utterance.pitch = 1.02;

    const swedishVoice = findSwedishVoice();
    if (swedishVoice) {
      utterance.voice = swedishVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore if browser blocks TTS
  }
}
