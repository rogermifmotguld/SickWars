import React, { useState } from 'react';
import { Volume2, ArrowRight, RotateCcw, Check } from 'lucide-react';
import { LetterItem, SensorySettings } from '../types';
import { SWEDISH_ALPHABET } from '../data/content';
import { StickerGlyph } from './StoryIcons';
import {
  playGentleTap,
  playLetterVoice,
  playSoftChord,
  playSoftNote,
  playVoiceClip,
  speakSwedish,
} from '../utils/audio';

interface LettersRoomProps {
  settings: SensorySettings;
  onCompleteSet: () => void;
  onBackHome: () => void;
}

type Mode = 'explore' | 'find';

function buildLetterRound(previous?: string) {
  const pool = SWEDISH_ALPHABET.filter((l) => l.letter !== previous);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const opts = new Set<LetterItem>([target]);
  while (opts.size < 3) {
    const candidate = SWEDISH_ALPHABET[Math.floor(Math.random() * SWEDISH_ALPHABET.length)];
    opts.add(candidate);
  }
  const options = Array.from(opts).sort(() => Math.random() - 0.5);
  return { target, options };
}

export function LettersRoom({ settings, onCompleteSet, onBackHome }: LettersRoomProps) {
  const [mode, setMode] = useState<Mode>('explore');
  const [selected, setSelected] = useState<LetterItem>(SWEDISH_ALPHABET[0]);

  const [roundIndex, setRoundIndex] = useState(0);
  const [finishedSet, setFinishedSet] = useState(false);
  const [round, setRound] = useState(() => buildLetterRound());
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'hint' | 'success'; text: string }>({
    kind: 'idle',
    text: '',
  });
  const [nudgedLetter, setNudgedLetter] = useState<string | null>(null);
  const [voiceWarning, setVoiceWarning] = useState(false);

  const handleSelectLetter = (item: LetterItem, index: number) => {
    setSelected(item);
    setVoiceWarning(false);
    playSoftNote(index % 8, settings.soundEnabled, 0.06);
    playLetterVoice(item.letter, settings.voiceEnabled, `${item.soundCue}.`, () => {
      setVoiceWarning(true);
    });
  };

  const resetGame = (announce = true) => {
    const nextRound = buildLetterRound();
    setFinishedSet(false);
    setRoundIndex(0);
    setRound(nextRound);
    setFeedback({ kind: 'idle', text: '' });
    setNudgedLetter(null);
    if (announce) {
      playSoftNote(2, settings.soundEnabled, 0.06);
      playLetterVoice(nextRound.target.letter, settings.voiceEnabled, `Hitta bokstaven ${nextRound.target.soundCue}.`);
    }
  };

  const handlePickLetter = (item: LetterItem) => {
    if (feedback.kind === 'success') return;
    if (item.letter === round.target.letter) {
      playSoftChord(settings.soundEnabled);
      setFeedback({
        kind: 'success',
        text: `Ja! ${item.letter} som i ${item.word.toLowerCase()}.`,
      });
      playLetterVoice(item.letter, settings.voiceEnabled, `Ja! ${item.soundCue}.`);
    } else {
      playGentleTap(settings.soundEnabled);
      setNudgedLetter(item.letter);
      window.setTimeout(() => setNudgedLetter(null), 320);
      setFeedback({
        kind: 'hint',
        text: `Det där är ${item.letter} (${item.word}). Vi letar efter ${round.target.letter}.`,
      });
      playVoiceClip('try_again', settings.voiceEnabled, `Det där är ${item.letter}. Vi letar efter ${round.target.soundCue}.`);
    }
  };

  const handleNextRound = () => {
    if (roundIndex >= 2) {
      setFinishedSet(true);
      onCompleteSet();
      playSoftChord(settings.soundEnabled);
      playVoiceClip('praise_done', settings.voiceEnabled, 'Bra jobbat! Ett nytt björklöv finns nu i din bok.');
    } else {
      const nextRound = buildLetterRound(round.target.letter);
      setRoundIndex(roundIndex + 1);
      setRound(nextRound);
      setFeedback({ kind: 'idle', text: '' });
      setNudgedLetter(null);
      playSoftNote((roundIndex + 1) % 6, settings.soundEnabled, 0.06);
      playLetterVoice(nextRound.target.letter, settings.voiceEnabled, `Hitta bokstaven ${nextRound.target.soundCue}.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Bokstäver · Svenska alfabetet A–Ö
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1" style={{ color: 'var(--ink)' }}>
            Bokstäver & ljud
          </h1>
        </div>

        <div
          className="flex items-center p-1 rounded-xl border self-start md:self-auto"
          style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--line)' }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('explore');
              playSoftNote(0, settings.soundEnabled, 0.08);
              speakSwedish('Utforska alfabetet. Tryck på en bokstav.', settings.voiceEnabled);
            }}
            className="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: mode === 'explore' ? 'var(--surface)' : 'transparent',
              color: mode === 'explore' ? 'var(--ink)' : 'var(--ink-muted)',
            }}
          >
            Utforska A–Ö
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('find');
              resetGame(true);
            }}
            className="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: mode === 'find' ? 'var(--surface)' : 'transparent',
              color: mode === 'find' ? 'var(--ink)' : 'var(--ink-muted)',
            }}
          >
            Hitta bokstaven
          </button>
        </div>
      </div>

      {mode === 'explore' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active letter showcase */}
          <section
            className="lg:col-span-5 rounded-3xl border p-8 flex flex-col items-center text-center gap-5"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
          >
            <div
              className="w-40 h-40 rounded-3xl flex items-baseline justify-center gap-2 pt-7"
              style={{ backgroundColor: 'var(--berry-soft)', color: 'var(--berry)' }}
            >
              <span className="text-7xl font-bold leading-none">{selected.letter}</span>
              <span className="text-5xl font-bold leading-none opacity-85">{selected.lower}</span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>
                <span style={{ color: 'var(--berry)' }}>{selected.word.slice(0, 1)}</span>
                {selected.word.slice(1)}
              </h2>
              <p className="text-base" style={{ color: 'var(--ink-muted)' }}>
                {selected.sentence}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                playSoftNote(selected.letter.charCodeAt(0) % 8, settings.soundEnabled, 0.06);
                setVoiceWarning(false);
                playLetterVoice(selected.letter, settings.voiceEnabled, `${selected.soundCue}.`, () => {
                  setVoiceWarning(true);
                });
              }}
              className="px-6 py-3 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'var(--teal)' }}
            >
              <Volume2 className="w-4 h-4" />
              <span>Hör bokstaven</span>
            </button>

            {voiceWarning && (
              <p className="text-xs max-w-xs" style={{ color: 'var(--ink-muted)' }}>
                Kunde inte spela upp ljudet just nu. Kontrollera att mediavolymen är uppe och att Röstläsning är på.
              </p>
            )}
          </section>

          {/* Spacious alphabet grid */}
          <section
            className="lg:col-span-7 rounded-3xl border p-5 md:p-6"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
          >
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
              {SWEDISH_ALPHABET.map((item, idx) => {
                const active = item.letter === selected.letter;
                return (
                  <button
                    key={item.letter}
                    type="button"
                    onClick={() => handleSelectLetter(item, idx)}
                    aria-pressed={active}
                    className="h-14 md:h-16 rounded-2xl border-2 text-2xl font-bold transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--berry-soft)' : 'var(--canvas)',
                      borderColor: active ? 'var(--berry)' : 'var(--line)',
                      color: active ? 'var(--berry)' : 'var(--ink)',
                    }}
                  >
                    {item.letter}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        <section
          className="rounded-3xl border p-6 md:p-10 space-y-8"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          {finishedSet ? (
            <div className="py-8 flex flex-col items-center text-center gap-5 animate-soft-pop">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--berry-soft)' }}
              >
                <StickerGlyph kind="leaf" size={60} />
              </div>
              <h2 className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>
                Fint jobbat med bokstäverna!
              </h2>
              <p className="text-lg max-w-md" style={{ color: 'var(--ink-muted)' }}>
                Du har hittat tre bokstäver i din egen takt och fått ett nytt märke.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => resetGame(true)}
                  className="px-6 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: 'var(--teal)' }}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Spela igen</span>
                </button>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-6 py-3.5 rounded-2xl text-base font-semibold border cursor-pointer whitespace-nowrap"
                  style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
                >
                  Tillbaka till Gläntan
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                    Runda {roundIndex + 1} av 3
                  </span>
                  <div className="flex items-center gap-2" aria-hidden="true">
                    {[0, 1, 2].map((step) => (
                      <span
                        key={step}
                        className="w-8 h-3 rounded-full transition-colors"
                        style={{
                          backgroundColor:
                            step < roundIndex || (step === roundIndex && feedback.kind === 'success')
                              ? 'var(--moss)'
                              : step === roundIndex
                              ? 'var(--amber)'
                              : 'var(--surface-soft)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    playLetterVoice(
                      round.target.letter,
                      settings.voiceEnabled,
                      `Hitta bokstaven ${round.target.soundCue}.`
                    )
                  }
                  className="px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Lyssna</span>
                </button>
              </div>

              <div className="text-center space-y-2">
                <h2 className="text-2xl md:text-3xl font-semibold" style={{ color: 'var(--ink)' }}>
                  Hitta bokstaven <span style={{ color: 'var(--berry)' }}>{round.target.letter}</span>
                </h2>
                <p className="text-lg" style={{ color: 'var(--ink-muted)' }}>
                  Som i <strong style={{ color: 'var(--ink)' }}>{round.target.word}</strong>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto">
                {round.options.map((opt) => {
                  const isSolved = feedback.kind === 'success' && opt.letter === round.target.letter;
                  const isNudged = nudgedLetter === opt.letter;
                  return (
                    <button
                      key={opt.letter}
                      type="button"
                      onClick={() => handlePickLetter(opt)}
                      className={`h-28 md:h-32 rounded-3xl border-2 text-4xl md:text-5xl font-bold flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                        isNudged ? 'animate-gentle-nudge' : ''
                      }`}
                      style={{
                        backgroundColor: isSolved ? 'var(--moss-soft)' : 'var(--canvas)',
                        borderColor: isSolved ? 'var(--moss)' : 'var(--line)',
                        color: isSolved ? 'var(--moss)' : 'var(--ink)',
                      }}
                    >
                      <span className="flex items-center gap-1.5">
                        {opt.letter}
                        {isSolved && <Check className="w-7 h-7" />}
                      </span>
                      <span className="text-sm font-normal opacity-75">{opt.lower}</span>
                    </button>
                  );
                })}
              </div>

              {feedback.kind !== 'idle' && (
                <div
                  role="status"
                  className="max-w-xl mx-auto rounded-2xl p-4 text-center text-base font-semibold"
                  style={{
                    backgroundColor:
                      feedback.kind === 'success' ? 'var(--moss-soft)' : 'var(--amber-soft)',
                    color: feedback.kind === 'success' ? 'var(--moss)' : 'var(--ink)',
                  }}
                >
                  {feedback.text}
                </div>
              )}

              {feedback.kind === 'success' && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="px-7 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: 'var(--teal)' }}
                  >
                    <span>{roundIndex >= 2 ? 'Se ditt märke' : 'Nästa bokstav'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
