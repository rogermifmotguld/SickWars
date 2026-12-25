import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, CloudRain, RotateCcw } from 'lucide-react';
import roomCalmImg from '../assets/images/room_calm_1798178600435.jpg';
import { SensorySettings } from '../types';
import { playSoftChord, playSoftRippleTone, playVoiceClip, speakSwedish } from '../utils/audio';

interface CalmRoomProps {
  settings: SensorySettings;
  onChangeSettings: (next: Partial<SensorySettings>) => void;
  onCompleteBreathSet: () => void;
}

type Phase = 'in' | 'hold' | 'out';

interface Ripple {
  id: number;
  x: number;
  y: number;
  createdAt: number;
}

const PHASE_DURATION: Record<Phase, number> = {
  in: 4000,
  hold: 2000,
  out: 4000,
};

const PHASE_LABEL: Record<Phase, string> = {
  in: 'Andas in lugnt genom näsan',
  hold: 'Håll kvar mjukt en liten stund',
  out: 'Andas ut sakta genom munnen',
};

const PHASE_CLIP: Record<Phase, string> = {
  in: 'breath_in',
  hold: 'breath_hold',
  out: 'breath_out',
};

const NEXT_PHASE: Record<Phase, Phase> = {
  in: 'hold',
  hold: 'out',
  out: 'in',
};

export function CalmRoom({ settings, onChangeSettings, onCompleteBreathSet }: CalmRoomProps) {
  const [breathingActive, setBreathingActive] = useState(false);
  const [phase, setPhase] = useState<Phase>('in');
  const [phaseProgress, setPhaseProgress] = useState(0); // 0 to 1
  const [completedBreaths, setCompletedBreaths] = useState(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [calmImageFailed, setCalmImageFailed] = useState(false);

  const rippleIdRef = useRef(0);
  const pondTapCountRef = useRef(0);
  const phaseStartRef = useRef<number>(Date.now());
  const voiceRef = useRef(settings.voiceEnabled);
  const soundRef = useRef(settings.soundEnabled);
  const completeCbRef = useRef(onCompleteBreathSet);

  voiceRef.current = settings.voiceEnabled;
  soundRef.current = settings.soundEnabled;
  completeCbRef.current = onCompleteBreathSet;

  useEffect(() => {
    if (!breathingActive) return;

    phaseStartRef.current = Date.now();
    playVoiceClip(PHASE_CLIP[phase], voiceRef.current, PHASE_LABEL[phase]);

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - phaseStartRef.current;
      const duration = PHASE_DURATION[phase];
      const ratio = Math.min(1, elapsed / duration);
      setPhaseProgress(ratio);

      if (elapsed >= duration) {
        const next = NEXT_PHASE[phase];
        if (phase === 'out') {
          setCompletedBreaths((prev) => {
            const count = prev + 1;
            if (count === 3) {
              playSoftChord(soundRef.current);
              completeCbRef.current();
            }
            return count;
          });
        }
        phaseStartRef.current = Date.now();
        setPhase(next);
        setPhaseProgress(0);
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, [breathingActive, phase]);

  // Clean up old ripples gently
  useEffect(() => {
    if (ripples.length === 0) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setRipples((prev) => prev.filter((r) => now - r.createdAt < 2600));
    }, 400);
    return () => window.clearInterval(timer);
  }, [ripples.length]);

  const handleToggleBreath = () => {
    if (breathingActive) {
      setBreathingActive(false);
      speakSwedish('Vi pausar en stund.', settings.voiceEnabled, 0.78);
    } else {
      setPhase('in');
      setPhaseProgress(0);
      setBreathingActive(true);
    }
  };

  const handleResetBreath = () => {
    setBreathingActive(false);
    setPhase('in');
    setPhaseProgress(0);
    setCompletedBreaths(0);
    speakSwedish('Vi börjar om i lugn takt.', settings.voiceEnabled, 0.78);
  };

  const handlePondTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    rippleIdRef.current += 1;
    pondTapCountRef.current += 1;
    setRipples((prev) => [
      ...prev.slice(-8),
      { id: rippleIdRef.current, x, y, createdAt: Date.now() },
    ]);
    playSoftRippleTone(settings.soundEnabled);
    if (!breathingActive && pondTapCountRef.current % 3 === 1) {
      const clip = pondTapCountRef.current % 6 === 1 ? 'pond_calm' : 'pond_soft';
      playVoiceClip(clip, settings.voiceEnabled, 'Lugnt och stilla.');
    }
  };

  // Scale breathing circle smoothly unless reduceMotion is enabled
  let circleScale = 0.72;
  if (breathingActive && !settings.reduceMotion) {
    if (phase === 'in') circleScale = 0.72 + phaseProgress * 0.4;
    if (phase === 'hold') circleScale = 1.12;
    if (phase === 'out') circleScale = 1.12 - phaseProgress * 0.4;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Andas & vila · En stilla paus när det blir mycket
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1" style={{ color: 'var(--ink)' }}>
            Stilla dammen
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !settings.ambientRain;
            onChangeSettings({ ambientRain: next });
            speakSwedish(next ? 'Skogsbrus är nu på.' : 'Nu är det tyst i skogen.', settings.voiceEnabled, 0.76);
          }}
          aria-pressed={settings.ambientRain}
          className="px-5 py-2.5 rounded-2xl border text-sm font-semibold flex items-center gap-2 self-start md:self-auto whitespace-nowrap cursor-pointer"
          style={{
            backgroundColor: settings.ambientRain ? 'var(--sky-soft)' : 'var(--surface)',
            borderColor: settings.ambientRain ? 'var(--sky)' : 'var(--line)',
            color: settings.ambientRain ? 'var(--sky)' : 'var(--ink)',
          }}
        >
          <CloudRain className="w-4 h-4" />
          <span>Skogsbrus · {settings.ambientRain ? 'På' : 'Av'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Breathing Circle Stage */}
        <section
          className="lg:col-span-6 rounded-3xl border p-7 md:p-10 flex flex-col items-center justify-between text-center gap-6"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          <div className="space-y-1">
            <h2 className="text-2xl font-bold" style={{ color: 'var(--ink)' }}>
              Andas med ljuscirkeln
            </h2>
            <p className="text-sm tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              Lugna andetag i dag: {completedBreaths}
            </p>
          </div>

          <div className="w-56 h-56 flex items-center justify-center relative">
            <div
              className="w-44 h-44 rounded-full flex items-center justify-center transition-transform duration-150 ease-linear"
              style={{
                backgroundColor: 'var(--sky-soft)',
                transform: `scale(${circleScale})`,
              }}
            >
              <div
                className="w-28 h-28 rounded-full flex items-center justify-center border-2"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--sky)' }}
              >
                <span className="font-display text-lg font-bold" style={{ color: 'var(--sky)' }}>
                  {breathingActive ? (phase === 'in' ? 'In' : phase === 'hold' ? 'Håll' : 'Ut') : 'Redo'}
                </span>
              </div>
            </div>
          </div>

          <div className="w-full max-w-sm space-y-3">
            <p className="text-lg font-semibold min-h-[28px]" style={{ color: 'var(--ink)' }}>
              {breathingActive ? PHASE_LABEL[phase] : 'Tryck på Starta när du vill pausa'}
            </p>

            {/* Clear linear pacing bar for predictability (works with reduced motion) */}
            <div
              className="w-full h-3 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--surface-soft)' }}
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{
                  width: `${breathingActive ? Math.round(phaseProgress * 100) : 0}%`,
                  backgroundColor: 'var(--sky)',
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleToggleBreath}
              className="px-6 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'var(--teal)' }}
            >
              {breathingActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{breathingActive ? 'Pausa' : 'Starta'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetBreath}
              className="px-5 py-3.5 rounded-2xl text-base font-semibold border flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Börja om</span>
            </button>
          </div>
        </section>

        {/* Quiet Interactive Pond Ripple Canvas */}
        <section
          className="lg:col-span-6 rounded-3xl border overflow-hidden relative min-h-[380px] flex flex-col justify-end cursor-pointer select-none"
          style={{ borderColor: 'var(--line)', backgroundColor: 'var(--sky-soft)' }}
          onClick={handlePondTap}
          role="button"
          tabIndex={0}
          aria-label="Tryck på dammen för att skapa lugna ringar på vattnet"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              rippleIdRef.current += 1;
              setRipples((prev) => [
                ...prev.slice(-8),
                { id: rippleIdRef.current, x: 220, y: 180, createdAt: Date.now() },
              ]);
              playSoftRippleTone(settings.soundEnabled);
            }
          }}
        >
          {!calmImageFailed && (
            <img
              src={roomCalmImg}
              alt="Peaceful forest pond with soft ripples and dandelion seeds"
              referrerPolicy="no-referrer"
              onError={() => setCalmImageFailed(true)}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          )}

          {/* Soft readable scrim at bottom */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, rgba(39,48,42,0.72) 0%, rgba(39,48,42,0.12) 48%, rgba(39,48,42,0.02) 100%)',
            }}
          />

          {/* Interactive slow concentric ripples */}
          {ripples.map((ripple) => (
            <span
              key={ripple.id}
              className="pointer-events-none absolute rounded-full border-2 border-[#fffcf6]/80"
              style={{
                left: ripple.x - 56,
                top: ripple.y - 56,
                width: 112,
                height: 112,
                animation: settings.reduceMotion ? 'none' : 'ripple-expand 2.4s ease-out forwards',
                opacity: settings.reduceMotion ? 0.5 : undefined,
              }}
            />
          ))}

          <div className="relative z-10 p-6 md:p-8 text-[#fffcf6]">
            <h2 className="text-2xl font-bold leading-snug">Stilla ringar i dammen</h2>
            <p className="text-base mt-1 text-[#fffcf6]/90">
              Tryck var du vill på vattnet för att skicka mjuka ringar och lugna toner.
            </p>
          </div>
        </section>
      </div>

      {/* Rain Volume control if active */}
      {settings.ambientRain && (
        <div
          className="rounded-2xl border p-5 flex flex-wrap items-center gap-4"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          <label
            htmlFor="calm-rain-volume"
            className="text-sm font-semibold whitespace-nowrap"
            style={{ color: 'var(--ink)' }}
          >
            Styrka på skogsbrus: <span className="tabular-nums">{Math.round(settings.ambientVolume * 100)}%</span>
          </label>
          <input
            id="calm-rain-volume"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={settings.ambientVolume}
            onChange={(e) => onChangeSettings({ ambientVolume: Number(e.target.value) })}
            className="w-60 accent-[#2c6e63] cursor-pointer"
          />
        </div>
      )}

      <style>{`
        @keyframes ripple-expand {
          0% { transform: scale(0.2); opacity: 0.9; }
          100% { transform: scale(1.7); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
