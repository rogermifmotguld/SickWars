import React, { useMemo, useState } from 'react';
import { Volume2, RotateCcw, ArrowRight, Check } from 'lucide-react';
import { CountingItemType, SensorySettings } from '../types';
import { SWEDISH_NUMBERS } from '../data/content';
import { CountingGlyph, StickerGlyph } from './StoryIcons';
import { playGentleTap, playSoftChord, playSoftNote, speakSwedish } from '../utils/audio';

interface CountingRoomProps {
  settings: SensorySettings;
  onCompleteSet: () => void;
  onBackHome: () => void;
}

type Mode = 'tap' | 'find';

const ITEM_META: Record<CountingItemType, { singular: string; plural: string }> = {
  lingon: { singular: 'lingon', plural: 'lingon' },
  ekollon: { singular: 'ekollon', plural: 'ekollon' },
  sten: { singular: 'sten', plural: 'stenar' },
  lov: { singular: 'björklöv', plural: 'björklöv' },
};

const ROUND_ITEMS: CountingItemType[] = ['lingon', 'ekollon', 'sten', 'lov'];

function buildRound(roundNumber: number, levelMax: number) {
  const item = ROUND_ITEMS[roundNumber % ROUND_ITEMS.length];
  const target = Math.floor(Math.random() * levelMax) + 1;
  const optionSet = new Set<number>([target]);
  while (optionSet.size < 3) {
    const candidate = Math.max(1, Math.min(10, target + (Math.floor(Math.random() * 5) - 2)));
    optionSet.add(candidate);
    if (optionSet.size < 3) {
      optionSet.add(Math.floor(Math.random() * Math.max(levelMax, 3)) + 1);
    }
  }
  const options = Array.from(optionSet).sort((a, b) => a - b);
  return { item, target, options };
}

export function CountingRoom({ settings, onCompleteSet, onBackHome }: CountingRoomProps) {
  const [mode, setMode] = useState<Mode>('tap');
  const [maxNum, setMaxNum] = useState<5 | 10>(5);
  const [roundIndex, setRoundIndex] = useState(0); // 0, 1, 2
  const [finishedSet, setFinishedSet] = useState(false);

  const [roundData, setRoundData] = useState(() => buildRound(0, 5));
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'hint' | 'success'; text: string }>({
    kind: 'idle',
    text: '',
  });
  const [nudgedOption, setNudgedOption] = useState<number | null>(null);

  const meta = ITEM_META[roundData.item];
  const allTapped = countedIndices.length === roundData.target;

  const instructionText = useMemo(() => {
    if (mode === 'tap') {
      if (!allTapped) {
        return `Tryck på varje ${meta.singular} för att räkna tillsammans.`;
      }
      return `Hur många ${meta.plural} räknade vi?`;
    }
    return `Räkna i lugn takt. Hur många ${meta.plural} finns på brickan?`;
  }, [mode, allTapped, meta]);

  const startNextRound = (nextIdx: number, nextMax = maxNum, announce = false, nextMode: Mode = mode) => {
    const nextData = buildRound(nextIdx, nextMax);
    const nextMeta = ITEM_META[nextData.item];
    setRoundIndex(nextIdx);
    setRoundData(nextData);
    setCountedIndices([]);
    setFeedback({ kind: 'idle', text: '' });
    setNudgedOption(null);
    if (announce) {
      playSoftNote(nextIdx % 6, settings.soundEnabled, 0.08);
      const prompt =
        nextMode === 'tap'
          ? `Tryck på varje ${nextMeta.singular} för att räkna tillsammans.`
          : `Räkna i lugn takt. Hur många ${nextMeta.plural} finns på brickan?`;
      speakSwedish(prompt, settings.voiceEnabled);
    }
  };

  const resetSet = (nextMax = maxNum, announce = false, nextMode: Mode = mode) => {
    setFinishedSet(false);
    startNextRound(0, nextMax, announce, nextMode);
  };

  const handleTapItem = (idx: number) => {
    if (countedIndices.includes(idx)) {
      const order = countedIndices.indexOf(idx) + 1;
      playSoftNote(order - 1, settings.soundEnabled, 0.065);
      speakSwedish(SWEDISH_NUMBERS[order] || String(order), settings.voiceEnabled, 0.78);
      return;
    }
    const next = [...countedIndices, idx];
    setCountedIndices(next);
    const numWord = SWEDISH_NUMBERS[next.length] || String(next.length);
    playSoftNote(next.length - 1, settings.soundEnabled, 0.085);
    if (next.length === roundData.target) {
      speakSwedish(`${numWord}! Hur många ${meta.plural} räknade vi?`, settings.voiceEnabled, 0.78);
    } else {
      speakSwedish(numWord, settings.voiceEnabled, 0.78);
    }
  };

  const handlePickOption = (value: number) => {
    if (feedback.kind === 'success') return;
    if (value === roundData.target) {
      playSoftChord(settings.soundEnabled);
      const word = SWEDISH_NUMBERS[value];
      setFeedback({
        kind: 'success',
        text: `Helt rätt! Det är ${value} ${meta.plural}.`,
      });
      speakSwedish(`Helt rätt! ${word} ${meta.plural}.`, settings.voiceEnabled);
    } else {
      playGentleTap(settings.soundEnabled);
      setNudgedOption(value);
      window.setTimeout(() => setNudgedOption(null), 320);
      const word = SWEDISH_NUMBERS[value] || String(value);
      setFeedback({
        kind: 'hint',
        text:
          value < roundData.target
            ? 'Det finns lite fler. Räkna lugnt en gång till.'
            : 'Det är lite färre än så. Räkna lugnt en gång till.',
      });
      speakSwedish(
        `Det var ${word}. ${
          value < roundData.target ? 'Det finns lite fler.' : 'Det är lite färre.'
        } Vi provar igen i lugn takt.`,
        settings.voiceEnabled
      );
    }
  };

  const handleContinue = () => {
    if (roundIndex >= 2) {
      setFinishedSet(true);
      onCompleteSet();
      playSoftChord(settings.soundEnabled);
      speakSwedish('Bra jobbat! Du har samlat ett fint naturmärke i din bok.', settings.voiceEnabled);
    } else {
      startNextRound(roundIndex + 1, maxNum, true, mode);
    }
  };

  return (
    <div className="space-y-6">
      {/* Room header + mode controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Räkna · Utan klocka och stress
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1" style={{ color: 'var(--ink)' }}>
            Räkna med Bumo
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex items-center p-1 rounded-xl border"
            style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--line)' }}
          >
            <button
              type="button"
              onClick={() => {
                setMode('tap');
                resetSet(maxNum, true, 'tap');
              }}
              className="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: mode === 'tap' ? 'var(--surface)' : 'transparent',
                color: mode === 'tap' ? 'var(--ink)' : 'var(--ink-muted)',
              }}
            >
              Tryck och räkna
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('find');
                resetSet(maxNum, true, 'find');
              }}
              className="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: mode === 'find' ? 'var(--surface)' : 'transparent',
                color: mode === 'find' ? 'var(--ink)' : 'var(--ink-muted)',
              }}
            >
              Välj siffra
            </button>
          </div>

          <div
            className="flex items-center p-1 rounded-xl border"
            style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--line)' }}
          >
            <button
              type="button"
              onClick={() => {
                setMaxNum(5);
                resetSet(5, true, mode);
              }}
              className="px-3.5 py-2 rounded-lg text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: maxNum === 5 ? 'var(--surface)' : 'transparent',
                color: maxNum === 5 ? 'var(--ink)' : 'var(--ink-muted)',
              }}
            >
              1–5
            </button>
            <button
              type="button"
              onClick={() => {
                setMaxNum(10);
                resetSet(10, true, mode);
              }}
              className="px-3.5 py-2 rounded-lg text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: maxNum === 10 ? 'var(--surface)' : 'transparent',
                color: maxNum === 10 ? 'var(--ink)' : 'var(--ink-muted)',
              }}
            >
              1–10
            </button>
          </div>
        </div>
      </div>

      {/* Main Play Stage */}
      <section
        className="rounded-3xl border p-6 md:p-10 space-y-8"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        {finishedSet ? (
          <div className="py-8 flex flex-col items-center text-center gap-5 animate-soft-pop">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--moss-soft)' }}
            >
              <StickerGlyph kind="lingon" size={60} />
            </div>
            <h2 className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>
              Lugnt och fint räknat!
            </h2>
            <p className="text-lg max-w-md" style={{ color: 'var(--ink-muted)' }}>
              Du har gjort tre rundor och fått ett nytt naturmärke i Min bok.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => resetSet(maxNum, true, mode)}
                className="px-6 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: 'var(--teal)' }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Räkna en gång till</span>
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
            {/* Predictable Step Stones */}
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
                onClick={() => speakSwedish(instructionText, settings.voiceEnabled)}
                className="px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                <Volume2 className="w-4 h-4" />
                <span>Lyssna</span>
              </button>
            </div>

            <h2 className="text-2xl md:text-3xl font-semibold text-center" style={{ color: 'var(--ink)' }}>
              {instructionText}
            </h2>

            {/* Counting Tray */}
            <div
              className="rounded-3xl p-6 md:p-8 min-h-[180px] flex flex-wrap items-center justify-center gap-4 md:gap-6"
              style={{ backgroundColor: 'var(--surface-soft)' }}
            >
              {Array.from({ length: roundData.target }).map((_, idx) => {
                const countOrder = countedIndices.indexOf(idx);
                const isCounted = countOrder !== -1;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => mode === 'tap' && handleTapItem(idx)}
                    aria-label={
                      mode === 'tap'
                        ? isCounted
                          ? `Räknad som ${countOrder + 1}`
                          : `Tryck för att räkna ${meta.singular}`
                        : meta.singular
                    }
                    className={`relative w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center border-2 transition-transform duration-150 ${
                      mode === 'tap' ? 'cursor-pointer hover:scale-105' : 'cursor-default'
                    }`}
                    style={{
                      backgroundColor: isCounted ? 'var(--moss-soft)' : 'var(--surface)',
                      borderColor: isCounted ? 'var(--moss)' : 'var(--line)',
                    }}
                  >
                    <CountingGlyph type={roundData.item} size={56} />
                    {isCounted && (
                      <span
                        className="absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full text-sm font-bold text-[#fffcf6] flex items-center justify-center tabular-nums"
                        style={{ backgroundColor: 'var(--moss)' }}
                      >
                        {countOrder + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Number choices (always shown in 'find' mode, or once all items tapped in 'tap' mode) */}
            {(mode === 'find' || allTapped) && (
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
                  {roundData.options.map((opt) => {
                    const isSolved = feedback.kind === 'success' && opt === roundData.target;
                    const isNudged = nudgedOption === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handlePickOption(opt)}
                        className={`h-24 md:h-28 rounded-2xl border-2 font-display text-4xl md:text-5xl font-bold tabular-nums transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                          isNudged ? 'animate-gentle-nudge' : ''
                        }`}
                        style={{
                          backgroundColor: isSolved ? 'var(--moss-soft)' : 'var(--surface)',
                          borderColor: isSolved ? 'var(--moss)' : 'var(--line)',
                          color: isSolved ? 'var(--moss)' : 'var(--ink)',
                        }}
                      >
                        <span>{opt}</span>
                        {isSolved && <Check className="w-7 h-7" />}
                      </button>
                    );
                  })}
                </div>

                {feedback.kind !== 'idle' && (
                  <div
                    role="status"
                    className="max-w-lg mx-auto rounded-2xl p-4 text-center text-base font-semibold"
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
                      onClick={handleContinue}
                      className="px-7 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: 'var(--teal)' }}
                    >
                      <span>{roundIndex >= 2 ? 'Se ditt märke' : 'Nästa runda'}</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
