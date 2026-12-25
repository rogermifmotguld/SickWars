import React, { useState } from 'react';
import { Volume2, ArrowRight, RotateCcw, Check } from 'lucide-react';
import { EmotionId, EmotionItem, SensorySettings } from '../types';
import { EMOTIONS, EMOTION_SCENARIOS } from '../data/content';
import { EmotionFace, StickerGlyph } from './StoryIcons';
import {
  playEmotionVoice,
  playGentleTap,
  playSoftChord,
  playSoftNote,
  playVoiceClip,
  speakSwedish,
} from '../utils/audio';

interface FeelingsRoomProps {
  settings: SensorySettings;
  onCompleteSet: () => void;
  onBackHome: () => void;
}

type Mode = 'explore' | 'story';

export function FeelingsRoom({ settings, onCompleteSet, onBackHome }: FeelingsRoomProps) {
  const [mode, setMode] = useState<Mode>('explore');
  const [selected, setSelected] = useState<EmotionItem>(EMOTIONS[1]); // Start with Lugn

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [finishedSet, setFinishedSet] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'hint' | 'success'; text: string }>({
    kind: 'idle',
    text: '',
  });
  const [nudgedId, setNudgedId] = useState<EmotionId | null>(null);

  const activeScenario = EMOTION_SCENARIOS[scenarioIdx % EMOTION_SCENARIOS.length];

  const handleSelectEmotion = (emotion: EmotionItem, idx: number) => {
    setSelected(emotion);
    playSoftNote(idx, settings.soundEnabled, 0.06);
    playEmotionVoice(emotion.id, settings.voiceEnabled, `${emotion.label}. ${emotion.bodyCue}`);
  };

  const resetStories = (announce = true) => {
    const first = EMOTION_SCENARIOS[0];
    setFinishedSet(false);
    setScenarioIdx(0);
    setFeedback({ kind: 'idle', text: '' });
    setNudgedId(null);
    if (announce) {
      playSoftNote(2, settings.soundEnabled, 0.06);
      speakSwedish(`${first.story} ${first.question}`, settings.voiceEnabled);
    }
  };

  const handlePickAnswer = (id: EmotionId) => {
    if (feedback.kind === 'success') return;
    if (id === activeScenario.answer) {
      playSoftChord(settings.soundEnabled);
      setFeedback({ kind: 'success', text: activeScenario.explanation });
      playEmotionVoice(id, settings.voiceEnabled, activeScenario.explanation);
    } else {
      playGentleTap(settings.soundEnabled);
      setNudgedId(id);
      window.setTimeout(() => setNudgedId(null), 320);
      const picked = EMOTIONS.find((e) => e.id === id);
      setFeedback({
        kind: 'hint',
        text: `Bra gissat på ${picked?.label.toLowerCase()}. Prova att känna efter en gång till.`,
      });
      playVoiceClip('try_again', settings.voiceEnabled, `Det där är ${picked?.label}. Prova att känna efter en gång till.`);
    }
  };

  const handleNextScenario = () => {
    if ((scenarioIdx % 3) === 2) {
      setFinishedSet(true);
      onCompleteSet();
      playSoftChord(settings.soundEnabled);
      playVoiceClip('praise_done', settings.voiceEnabled, 'Så fint att du tänkte efter. Ett varmt hjärta finns nu i din bok.');
    } else {
      const nextIdx = scenarioIdx + 1;
      const nextScenario = EMOTION_SCENARIOS[nextIdx % EMOTION_SCENARIOS.length];
      setScenarioIdx(nextIdx);
      setFeedback({ kind: 'idle', text: '' });
      setNudgedId(null);
      playSoftNote(nextIdx % 6, settings.soundEnabled, 0.06);
      speakSwedish(`${nextScenario.story} ${nextScenario.question}`, settings.voiceEnabled);
    }
  };

  const stepInSet = scenarioIdx % 3;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Känslor · Alla känslor får finnas
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1" style={{ color: 'var(--ink)' }}>
            Känslor & vänner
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
              speakSwedish('Utforska känslor. Tryck på ett ansikte för att lyssna.', settings.voiceEnabled);
            }}
            className="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: mode === 'explore' ? 'var(--surface)' : 'transparent',
              color: mode === 'explore' ? 'var(--ink)' : 'var(--ink-muted)',
            }}
          >
            Utforska känslor
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('story');
              resetStories(true);
            }}
            className="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: mode === 'story' ? 'var(--surface)' : 'transparent',
              color: mode === 'story' ? 'var(--ink)' : 'var(--ink-muted)',
            }}
          >
            Hur mår Bumo?
          </button>
        </div>
      </div>

      {mode === 'explore' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 6 clear emotion buttons */}
          <section className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {EMOTIONS.map((emotion, idx) => {
              const active = emotion.id === selected.id;
              return (
                <button
                  key={emotion.id}
                  type="button"
                  onClick={() => handleSelectEmotion(emotion, idx)}
                  aria-pressed={active}
                  className="rounded-3xl border-2 p-5 flex flex-col items-center gap-3 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
                  style={{
                    backgroundColor: active ? emotion.accentBg : 'var(--surface)',
                    borderColor: active ? 'var(--ink)' : 'var(--line)',
                  }}
                >
                  <EmotionFace emotion={emotion.id} size={68} />
                  <span className="font-display text-lg font-bold" style={{ color: 'var(--ink)' }}>
                    {emotion.label}
                  </span>
                </button>
              );
            })}
          </section>

          {/* Calm detailed card */}
          <section
            className="lg:col-span-6 rounded-3xl border p-7 md:p-9 space-y-6"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
          >
            <div className="flex flex-wrap items-center gap-5">
              <div
                className="w-24 h-24 rounded-3xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: selected.accentBg }}
              >
                <EmotionFace emotion={selected.id} size={78} />
              </div>
              <div className="space-y-1 flex-1 min-w-[180px]">
                <h2 className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>
                  {selected.label}
                </h2>
                <p className="text-base" style={{ color: 'var(--ink-muted)' }}>
                  {selected.summary}
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
              <div>
                <h3 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                  Så kan det kännas i kroppen
                </h3>
                <p className="text-base mt-1 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {selected.bodyCue}
                </p>
              </div>

              <div className="rounded-2xl p-4" style={{ backgroundColor: selected.accentBg }}>
                <h3 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                  Vad som kan hjälpa
                </h3>
                <p className="text-base mt-1 leading-relaxed" style={{ color: 'var(--ink)' }}>
                  {selected.calmTip}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                speakSwedish(
                  `${selected.label}. ${selected.bodyCue} ${selected.calmTip}`,
                  settings.voiceEnabled
                )
              }
              className="px-6 py-3 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'var(--teal)' }}
            >
              <Volume2 className="w-4 h-4" />
              <span>Läs upp för mig</span>
            </button>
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
                style={{ backgroundColor: 'var(--amber-soft)' }}
              >
                <StickerGlyph kind="heart" size={60} />
              </div>
              <h2 className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>
                Du lyssnade så fint på känslorna!
              </h2>
              <p className="text-lg max-w-md" style={{ color: 'var(--ink-muted)' }}>
                Ett varmt hjärta finns nu sparat i Min bok.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (scenarioIdx + 1) % EMOTION_SCENARIOS.length;
                    const nextScenario = EMOTION_SCENARIOS[nextIdx];
                    setFinishedSet(false);
                    setScenarioIdx(nextIdx);
                    setFeedback({ kind: 'idle', text: '' });
                    playSoftNote(nextIdx % 6, settings.soundEnabled, 0.08);
                    speakSwedish(`${nextScenario.story} ${nextScenario.question}`, settings.voiceEnabled);
                  }}
                  className="px-6 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: 'var(--teal)' }}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Fler sagor</span>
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
                    Saga {stepInSet + 1} av 3
                  </span>
                  <div className="flex items-center gap-2" aria-hidden="true">
                    {[0, 1, 2].map((step) => (
                      <span
                        key={step}
                        className="w-8 h-3 rounded-full transition-colors"
                        style={{
                          backgroundColor:
                            step < stepInSet || (step === stepInSet && feedback.kind === 'success')
                              ? 'var(--moss)'
                              : step === stepInSet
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
                    speakSwedish(`${activeScenario.story} ${activeScenario.question}`, settings.voiceEnabled)
                  }
                  className="px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Lyssna på sagan</span>
                </button>
              </div>

              <div className="max-w-2xl mx-auto text-center space-y-3">
                <p className="text-2xl md:text-3xl font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
                  {activeScenario.story}
                </p>
                <p className="text-lg" style={{ color: 'var(--ink-muted)' }}>
                  {activeScenario.question}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
                {activeScenario.options.map((optId) => {
                  const emotion = EMOTIONS.find((e) => e.id === optId)!;
                  const isSolved = feedback.kind === 'success' && optId === activeScenario.answer;
                  const isNudged = nudgedId === optId;
                  return (
                    <button
                      key={optId}
                      type="button"
                      onClick={() => handlePickAnswer(optId)}
                      className={`rounded-3xl border-2 p-6 flex flex-col items-center gap-3 cursor-pointer transition-colors ${
                        isNudged ? 'animate-gentle-nudge' : ''
                      }`}
                      style={{
                        backgroundColor: isSolved ? 'var(--moss-soft)' : 'var(--canvas)',
                        borderColor: isSolved ? 'var(--moss)' : 'var(--line)',
                      }}
                    >
                      <EmotionFace emotion={emotion.id} size={72} />
                      <span
                        className="font-display text-xl font-bold flex items-center gap-1.5"
                        style={{ color: isSolved ? 'var(--moss)' : 'var(--ink)' }}
                      >
                        {emotion.label}
                        {isSolved && <Check className="w-5 h-5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {feedback.kind !== 'idle' && (
                <div
                  role="status"
                  className="max-w-2xl mx-auto rounded-2xl p-4 text-center text-base font-semibold"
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
                    onClick={handleNextScenario}
                    className="px-7 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: 'var(--teal)' }}
                  >
                    <span>{stepInSet === 2 ? 'Se ditt märke' : 'Nästa saga'}</span>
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
