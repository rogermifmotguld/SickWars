import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ProgressState, RoomId, SensorySettings } from '../types';
import { STICKER_COLLECTION } from '../data/content';
import { StickerGlyph } from './StoryIcons';
import { playSoftNote, speakSwedish } from '../utils/audio';

interface StickerBookProps {
  progress: ProgressState;
  settings: SensorySettings;
  onResetProgress: () => void;
  onSelectRoom: (room: RoomId) => void;
}

export function StickerBook({ progress, settings, onResetProgress, onSelectRoom }: StickerBookProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm tabular-nums" style={{ color: 'var(--ink-muted)' }}>
            Min bok · {progress.stickers.length} av {STICKER_COLLECTION.length} märken samlade
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1" style={{ color: 'var(--ink)' }}>
            Dina naturmärken
          </h1>
        </div>

        <p className="text-base" style={{ color: 'var(--ink-muted)' }}>
          Ingen brådska. Varje lugn stund räknas.
        </p>
      </div>

      {/* Summary strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {[
          { label: 'Sedda filmer', value: progress.filmsWatched || 0, room: 'films' as RoomId },
          { label: 'Räkna-rundor', value: progress.countingRounds, room: 'counting' as RoomId },
          { label: 'Bokstavs-rundor', value: progress.letterRounds, room: 'letters' as RoomId },
          { label: 'Känslo-rundor', value: progress.feelingRounds, room: 'feelings' as RoomId },
          { label: 'Lugna pauser', value: progress.calmBreaths, room: 'calm' as RoomId },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onSelectRoom(stat.room)}
            className="text-left rounded-2xl border p-5 transition-colors cursor-pointer"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
          >
            <div className="text-3xl font-bold tabular-nums font-display" style={{ color: 'var(--teal)' }}>
              {stat.value}
            </div>
            <div className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
              {stat.label}
            </div>
          </button>
        ))}
      </section>

      {/* Sticker Grid */}
      <section
        className="rounded-3xl border p-6 md:p-8"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
          {STICKER_COLLECTION.map((sticker, idx) => {
            const unlocked = progress.stickers.includes(sticker.id);
            return (
              <button
                key={sticker.id}
                type="button"
                onClick={() => {
                  playSoftNote(idx % 7, settings.soundEnabled, 0.075);
                  speakSwedish(
                    unlocked
                      ? `${sticker.title}. Det märket har du samlat i ${sticker.roomLabel}.`
                      : `${sticker.title}. Det här märket väntar i ${sticker.roomLabel}.`,
                    settings.voiceEnabled
                  );
                }}
                className="rounded-2xl border p-5 flex flex-col items-center text-center gap-2.5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
                style={{
                  backgroundColor: unlocked ? 'var(--canvas)' : 'var(--surface-soft)',
                  borderColor: unlocked ? 'var(--amber)' : 'var(--line)',
                  opacity: unlocked ? 1 : 0.72,
                }}
              >
                <div className={unlocked ? '' : 'grayscale opacity-45'}>
                  <StickerGlyph kind={sticker.kind} size={52} />
                </div>
                <div className="font-display font-bold text-base" style={{ color: 'var(--ink)' }}>
                  {sticker.title}
                </div>
                <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {sticker.roomLabel} · {unlocked ? 'Samlad' : 'Väntar'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Gentle 2-step reset (no window.confirm) */}
        <div
          className="mt-8 pt-6 border-t flex flex-wrap items-center justify-between gap-4"
          style={{ borderColor: 'var(--line)' }}
        >
          <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Förälder: du kan nollställa samlingen här om ni vill börja om från början.
          </p>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                setConfirmReset(true);
                speakSwedish('Vill du rensa boken och börja om?', settings.voiceEnabled);
              }}
              className="px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{ borderColor: 'var(--line)', color: 'var(--ink-muted)' }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Börja om</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#fffcf6] cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: 'var(--berry)' }}
              >
                Ja, rensa boken
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  speakSwedish('Vi behåller alla dina märken.', settings.voiceEnabled);
                }}
                className="px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer whitespace-nowrap"
                style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                Avbryt
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
