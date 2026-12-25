import React from 'react';
import { Volume2, VolumeX, MessageSquare, Eye, CloudRain, Sparkles } from 'lucide-react';
import { SensorySettings } from '../types';
import { playSoftNote, playVoiceClip, speakSwedish, stopSpeech } from '../utils/audio';

interface SensoryBarProps {
  settings: SensorySettings;
  onChange: (next: Partial<SensorySettings>) => void;
}

export function SensoryBar({ settings, onChange }: SensoryBarProps) {
  const toggleBtn = (
    active: boolean,
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    stateLabel: string
  ) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border"
      style={{
        backgroundColor: active ? 'var(--teal-soft)' : 'var(--surface)',
        borderColor: active ? 'var(--teal)' : 'var(--line)',
        color: active ? 'var(--teal)' : 'var(--ink-muted)',
      }}
    >
      {icon}
      <span>{label}</span>
      <span className="text-xs font-normal opacity-80">· {stateLabel}</span>
    </button>
  );

  return (
    <section
      aria-label="Sinnesinställningar"
      className="w-full rounded-2xl border p-5 md:p-6"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
            Anpassa efter dagsform
          </h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--ink-muted)' }}>
            Alla inställningar sparas automatiskt. Inga plötsliga ljud eller blinkningar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {toggleBtn(
            settings.soundEnabled,
            'Mjuka ljud',
            settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />,
            () => {
              const next = !settings.soundEnabled;
              onChange({ soundEnabled: next });
              if (next) playSoftNote(2, true, 0.08);
              speakSwedish(next ? 'Mjuka ljud är på.' : 'Mjuka ljud är av.', settings.voiceEnabled);
            },
            settings.soundEnabled ? 'På' : 'Av'
          )}

          {toggleBtn(
            settings.voiceEnabled,
            'Röstläsning',
            <MessageSquare className="w-4 h-4" />,
            () => {
              const next = !settings.voiceEnabled;
              onChange({ voiceEnabled: next });
              playSoftNote(3, settings.soundEnabled, 0.06);
              if (next) {
                playVoiceClip('voice_on', true, 'Röstläsning är nu på.');
              } else {
                stopSpeech();
              }
            },
            settings.voiceEnabled ? 'På' : 'Av'
          )}

          {toggleBtn(
            settings.reduceMotion,
            'Lugn rörelse',
            <Sparkles className="w-4 h-4" />,
            () => {
              const next = !settings.reduceMotion;
              onChange({ reduceMotion: next });
              playSoftNote(1, settings.soundEnabled, 0.08);
              speakSwedish(next ? 'Lugn rörelse är på.' : 'Lugn rörelse är av.', settings.voiceEnabled);
            },
            settings.reduceMotion ? 'På' : 'Av'
          )}

          {toggleBtn(
            settings.calmColors,
            'Stilla färger',
            <Eye className="w-4 h-4" />,
            () => {
              const next = !settings.calmColors;
              onChange({ calmColors: next });
              playSoftNote(0, settings.soundEnabled, 0.08);
              speakSwedish(next ? 'Stilla färger är på.' : 'Vanliga mjuka färger är på.', settings.voiceEnabled);
            },
            settings.calmColors ? 'På' : 'Av'
          )}

          {toggleBtn(
            settings.ambientRain,
            'Skogsbrus',
            <CloudRain className="w-4 h-4" />,
            () => {
              const next = !settings.ambientRain;
              onChange({ ambientRain: next });
              playSoftNote(4, settings.soundEnabled, 0.08);
              speakSwedish(next ? 'Skogsbrus är nu på.' : 'Nu är det tyst i skogen.', settings.voiceEnabled);
            },
            settings.ambientRain ? 'På' : 'Av'
          )}
        </div>
      </div>

      {settings.ambientRain && (
        <div
          className="mt-4 pt-4 border-t flex flex-wrap items-center gap-4"
          style={{ borderColor: 'var(--line)' }}
        >
          <label
            htmlFor="ambient-volume"
            className="text-sm font-semibold whitespace-nowrap"
            style={{ color: 'var(--ink)' }}
          >
            Styrka på skogsbrus: <span className="tabular-nums">{Math.round(settings.ambientVolume * 100)}%</span>
          </label>
          <input
            id="ambient-volume"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={settings.ambientVolume}
            onChange={(e) => onChange({ ambientVolume: Number(e.target.value) })}
            className="w-56 accent-[#2c6e63] cursor-pointer"
          />
        </div>
      )}
    </section>
  );
}
