// Soft, slow Web Audio API synthesizer + bundled calm Swedish MP3 voice clips.
// Real MP3 files work reliably on Android / Samsung Internet, iOS Safari, and GitHub Pages
// without depending on the device's built-in speechSynthesis engine.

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

// Single shared audio element prevents overlapping voices on fast taps
let activeVoiceAudio: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingSpeakTimer: number | null = null;
let cachedSwedishVoice: SpeechSynthesisVoice | null = null;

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

export function letterAudioKey(letter: string): string {
  const upper = letter.toUpperCase();
  if (upper === 'Å') return 'letter_aa';
  if (upper === 'Ä') return 'letter_ae';
  if (upper === 'Ö') return 'letter_oe';
  return `letter_${upper.toLowerCase()}`;
}

export function playSoftNote(index = 0, enabled = true, volume = 0.08): void {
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
  const notes = [0, 2, 4, 5];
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

export type SceneFoleyKind = 'hop' | 'plop' | 'whoosh' | 'splash' | 'chime' | 'puff';

export function playSceneFoley(kind: SceneFoleyKind, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const playTone = (
    startHz: number,
    endHz: number,
    dur: number,
    peak = 0.055,
    delay = 0,
    cutoff = 850
  ) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, now + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), now + delay + dur);

    filter.type = 'lowpass';
    filter.frequency.value = cutoff;

    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.linearRampToValueAtTime(peak, now + delay + Math.min(0.05, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + delay);
    osc.stop(now + delay + dur + 0.04);
  };

  if (kind === 'hop') {
    playTone(190, 340, 0.24, 0.05, 0, 900);
    playTone(340, 220, 0.22, 0.04, 0.16, 760);
  } else if (kind === 'plop') {
    playTone(230, 520, 0.16, 0.048, 0, 1100);
    playTone(280, 590, 0.15, 0.038, 0.24, 1100);
  } else if (kind === 'whoosh') {
    playTone(220, 440, 0.34, 0.045, 0, 700);
    playTone(440, 210, 0.42, 0.04, 0.28, 650);
  } else if (kind === 'splash') {
    playTone(360, 160, 0.2, 0.045, 0, 900);
    playTone(460, 220, 0.18, 0.035, 0.11, 980);
    playTone(300, 150, 0.22, 0.03, 0.24, 800);
  } else if (kind === 'puff') {
    playTone(180, 270, 0.55, 0.032, 0, 520);
  } else {
    playTone(329.63, 392.0, 0.45, 0.042, 0, 900);
    playTone(392.0, 523.25, 0.55, 0.036, 0.18, 950);
  }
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

function findSwedishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedSwedishVoice) return cachedSwedishVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const localSv = voices.find(
    (v) => v.localService && v.lang.toLowerCase().startsWith('sv')
  );
  const anySv = voices.find((v) => v.lang.toLowerCase().startsWith('sv'));
  cachedSwedishVoice = localSv || anySv || null;
  return cachedSwedishVoice;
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

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeech(): void {
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (activeVoiceAudio) {
    try {
      activeVoiceAudio.pause();
      activeVoiceAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeVoiceAudio = null;
  }
  if (!isSpeechSupported()) return;
  try {
    activeUtterance = null;
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

function runUtterance(
  text: string,
  rate: number,
  useVoiceObject: boolean,
  onError?: () => void
): void {
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'sv-SE';
  utterance.rate = Math.max(0.75, Math.min(1.0, rate));
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  if (useVoiceObject) {
    const swedishVoice = findSwedishVoice();
    if (swedishVoice) {
      utterance.voice = swedishVoice;
    }
  }

  utterance.onend = () => {
    if (activeUtterance === utterance) {
      activeUtterance = null;
    }
  };

  utterance.onerror = (ev) => {
    if (activeUtterance === utterance) {
      activeUtterance = null;
    }
    if (ev.error === 'canceled' || ev.error === 'interrupted') {
      return;
    }
    if (useVoiceObject) {
      runUtterance(text, rate, false, onError);
    } else if (onError) {
      onError();
    }
  };

  activeUtterance = utterance;

  if (synth.paused) {
    try {
      synth.resume();
    } catch {
      // ignore
    }
  }

  synth.speak(utterance);
}

export function speakSwedish(
  text: string,
  enabled = true,
  rate = 0.82,
  onError?: () => void
): void {
  if (!enabled || !text.trim()) return;
  if (!isSpeechSupported()) {
    onError?.();
    return;
  }

  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }

  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
      pendingSpeakTimer = window.setTimeout(() => {
        pendingSpeakTimer = null;
        try {
          runUtterance(text, rate, true, onError);
        } catch {
          onError?.();
        }
      }, 65);
    } else {
      runUtterance(text, rate, true, onError);
    }
  } catch {
    onError?.();
  }
}

export function playVoiceClip(
  clipKey: string,
  enabled = true,
  fallbackText?: string,
  onError?: () => void,
  onEnded?: () => void
): void {
  if (!enabled || typeof window === 'undefined') {
    onEnded?.();
    return;
  }

  // Stop any previously playing clip or speech so voices stay calm and single
  stopSpeech();

  try {
    const audio = new Audio(`./audio/${clipKey}.mp3`);
    audio.volume = 0.95;
    audio.preload = 'auto';
    activeVoiceAudio = audio;

    audio.addEventListener('ended', () => {
      if (activeVoiceAudio === audio) {
        activeVoiceAudio = null;
      }
      onEnded?.();
    });

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (activeVoiceAudio === audio) {
          activeVoiceAudio = null;
        }
        if (fallbackText) {
          speakSwedish(fallbackText, true, 0.82, onError);
        } else {
          onError?.();
        }
        onEnded?.();
      });
    }
  } catch {
    if (fallbackText) {
      speakSwedish(fallbackText, true, 0.82, onError);
    } else {
      onError?.();
    }
    onEnded?.();
  }
}

export function playLetterVoice(
  letter: string,
  enabled = true,
  fallbackText?: string,
  onError?: () => void
): void {
  playVoiceClip(letterAudioKey(letter), enabled, fallbackText, onError);
}

export function playNumberVoice(
  num: number,
  enabled = true,
  fallbackText?: string
): void {
  if (num >= 1 && num <= 10) {
    playVoiceClip(`num_${num}`, enabled, fallbackText);
  } else if (fallbackText) {
    speakSwedish(fallbackText, enabled, 0.82);
  }
}

export function playEmotionVoice(
  emotionId: string,
  enabled = true,
  fallbackText?: string
): void {
  playVoiceClip(`feel_${emotionId}`, enabled, fallbackText);
}
