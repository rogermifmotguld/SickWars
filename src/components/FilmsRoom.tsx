import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, ArrowLeft, Film, Music } from 'lucide-react';
import { FILMS } from '../data/films';
import { FilmCategory, FilmItem, SensorySettings } from '../types';
import { FilmStageArt, HotspotAction, StageBurst, StageHotspot, StageSpeechPop } from './FilmStageArt';
import {
  playClapSound,
  playDrumBeat,
  playMaracaShake,
  playSceneFoley,
  playSoftChord,
  playSoftNote,
  playStompSound,
  playVoiceClip,
  playXylophoneNote,
  SceneFoleyKind,
  startSingAlongLoop,
  stopSingAlongLoop,
  stopSpeech,
} from '../utils/audio';

interface FilmsRoomProps {
  settings: SensorySettings;
  onFilmFinished: () => void;
  onBackHome: () => void;
}

const CATEGORIES: { id: FilmCategory; label: string }[] = [
  { id: 'alla', label: 'Alla filmer' },
  { id: 'sang', label: 'Sång & dans' },
  { id: 'tokigt', label: 'Tokigt' },
  { id: 'larorikt', label: 'Räkna & ord' },
  { id: 'lugnt', label: 'Lugn & vila' },
];

interface ActionPadItem {
  label: string;
  sound: HotspotAction;
  noteIndex?: number;
  x: number;
  y: number;
  color: string;
}

function getActionPads(filmId: FilmItem['id']): ActionPadItem[] {
  if (filmId === 'band') {
    return [
      { label: 'Trumma', sound: 'drum', x: 268, y: 266, color: '#C97B2E' },
      { label: 'Maracas', sound: 'maraca', x: 392, y: 238, color: '#4D7C52' },
      { label: 'Xylofon', sound: 'xylophone', noteIndex: 4, x: 492, y: 274, color: '#4A7F99' },
      { label: 'Klappa', sound: 'clap', x: 185, y: 205, color: '#A95D4E' },
    ];
  }
  if (filmId === 'clap') {
    return [
      { label: 'Klappa!', sound: 'clap', x: 230, y: 215, color: '#2C6E63' },
      { label: 'Stampa!', sound: 'stomp', x: 230, y: 280, color: '#C98A2C' },
      { label: 'Snurra!', sound: 'spin', x: 430, y: 230, color: '#A95D4E' },
      { label: 'Tjo-ho!', sound: 'xylophone', noteIndex: 6, x: 330, y: 120, color: '#4D7C52' },
    ];
  }
  if (filmId === 'rainbowsong') {
    return [
      { label: 'Röd', sound: 'xylophone', noteIndex: 0, x: 210, y: 118, color: '#D5736C' },
      { label: 'Gul', sound: 'xylophone', noteIndex: 2, x: 295, y: 92, color: '#C98A2C' },
      { label: 'Grön', sound: 'xylophone', noteIndex: 4, x: 385, y: 102, color: '#4D7C52' },
      { label: 'Blå', sound: 'xylophone', noteIndex: 5, x: 462, y: 140, color: '#4A7F99' },
    ];
  }
  if (filmId === 'freeze') {
    return [
      { label: 'Dansa / Stanna!', sound: 'freeze', x: 320, y: 112, color: '#2C6E63' },
      { label: 'Trumma', sound: 'drum', x: 215, y: 222, color: '#C97B2E' },
      { label: 'Maracas', sound: 'maraca', x: 385, y: 240, color: '#4D7C52' },
      { label: 'Klappa!', sound: 'clap', x: 495, y: 224, color: '#A95D4E' },
    ];
  }
  if (filmId === 'frog') {
    return [
      { label: 'Plopp!', sound: 'bubble', x: 415, y: 175, color: '#4A7F99' },
      { label: 'Kvack!', sound: 'hop', x: 290, y: 240, color: '#3E7A69' },
      { label: 'Maracas', sound: 'maraca', x: 340, y: 200, color: '#4D7C52' },
    ];
  }
  return [
    { label: 'Klappa!', sound: 'clap', x: 240, y: 215, color: '#2C6E63' },
    { label: 'Trumma', sound: 'drum', x: 320, y: 225, color: '#C97B2E' },
    { label: 'Plinga!', sound: 'xylophone', noteIndex: 4, x: 420, y: 165, color: '#4A7F99' },
    { label: 'Dansa!', sound: 'spin', x: 320, y: 195, color: '#A95D4E' },
  ];
}

export function FilmsRoom({ settings, onFilmFinished, onBackHome }: FilmsRoomProps) {
  const [category, setCategory] = useState<FilmCategory>('alla');
  const [activeFilm, setActiveFilm] = useState<FilmItem | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0); // 0..3
  const [isPlaying, setIsPlaying] = useState(false);
  const [filmComplete, setFilmComplete] = useState(false);
  const [singMode, setSingMode] = useState(false);
  const [freezeOverride, setFreezeOverride] = useState<boolean | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [bursts, setBursts] = useState<StageBurst[]>([]);
  const [speechPop, setSpeechPop] = useState<StageSpeechPop | null>(null);
  const [isBoinging, setIsBoinging] = useState(false);

  const autoAdvanceRef = useRef<number | null>(null);
  const boingTimerRef = useRef<number | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const burstIdRef = useRef(1);
  const noteSeqRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const voiceRef = useRef(settings.voiceEnabled);
  const soundRef = useRef(settings.soundEnabled);
  const activeFilmRef = useRef(activeFilm);

  isPlayingRef.current = isPlaying;
  voiceRef.current = settings.voiceEnabled;
  soundRef.current = settings.soundEnabled;
  activeFilmRef.current = activeFilm;

  const clearAutoTimer = () => {
    if (autoAdvanceRef.current !== null) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearAutoTimer();
      stopSingAlongLoop();
      if (boingTimerRef.current !== null) window.clearTimeout(boingTimerRef.current);
      if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (!singMode || !activeFilm || !settings.soundEnabled) {
      stopSingAlongLoop();
      return;
    }
    startSingAlongLoop(activeFilm.id, true);
    return () => stopSingAlongLoop();
  }, [singMode, activeFilm, settings.soundEnabled]);

  const getSceneFoley = (filmId: FilmItem['id'], idx: number): SceneFoleyKind => {
    if (filmId === 'frog') return idx >= 1 ? 'plop' : 'hop';
    if (filmId === 'pancake') return idx === 1 ? 'whoosh' : idx === 2 ? 'plop' : 'hop';
    if (filmId === 'weather') return idx === 2 ? 'splash' : idx === 3 ? 'chime' : 'puff';
    if (filmId === 'moon') return idx === 2 ? 'puff' : 'chime';
    if (filmId === 'dance' || filmId === 'clap') return idx === 2 ? 'whoosh' : 'hop';
    if (filmId === 'band' || filmId === 'rainbowsong') return 'chime';
    if (filmId === 'freeze') return idx % 2 === 1 ? 'plop' : 'hop';
    if (filmId === 'fox') return idx === 2 ? 'plop' : 'hop';
    if (filmId === 'owl') return idx === 0 ? 'whoosh' : idx >= 2 ? 'puff' : 'hop';
    return idx === 2 ? 'hop' : 'plop';
  };

  const triggerActionSound = (action: HotspotAction, noteIndex?: number) => {
    const enabled = settings.soundEnabled;
    if (!enabled) return;
    if (action === 'drum') playDrumBeat(true);
    else if (action === 'maraca') playMaracaShake(true);
    else if (action === 'clap') playClapSound(true);
    else if (action === 'stomp') playStompSound(true);
    else if (action === 'xylophone' || action === 'note') {
      const idx = noteIndex !== undefined ? noteIndex : noteSeqRef.current++;
      playXylophoneNote(idx, true);
    } else if (action === 'bubble') playSceneFoley('plop', true);
    else if (action === 'splash') playSceneFoley('splash', true);
    else if (action === 'whoosh' || action === 'spin') playSceneFoley('whoosh', true);
    else if (action === 'puff') playSceneFoley('puff', true);
    else if (action === 'chime') playSceneFoley('chime', true);
    else if (action === 'freeze') playClapSound(true);
    else playSceneFoley('hop', true);
  };

  const triggerVisualFeedback = (x: number, y: number, color: string, label?: string) => {
    const id = burstIdRef.current++;
    setTapCount((c) => c + 1);
    setBursts((prev) => [...prev.slice(-4), { id, x, y, color }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 700);

    if (label) {
      setSpeechPop({ id, x, y, text: label, color });
      if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = window.setTimeout(() => {
        setSpeechPop(null);
      }, 1450);
    }

    setIsBoinging(false);
    if (boingTimerRef.current !== null) window.clearTimeout(boingTimerRef.current);
    window.requestAnimationFrame(() => {
      setIsBoinging(true);
      boingTimerRef.current = window.setTimeout(() => {
        setIsBoinging(false);
        boingTimerRef.current = null;
      }, 390);
    });
  };

  const handleHotspot = (spot: StageHotspot) => {
    if (spot.sound === 'freeze' && activeFilm?.id === 'freeze') {
      setFreezeOverride((prev) => {
        const current = prev !== null ? prev : sceneIdx === 1 || sceneIdx === 3;
        return !current;
      });
    }
    triggerActionSound(spot.sound, spot.noteIndex);
    triggerVisualFeedback(spot.x, spot.y, spot.color || '#2C6E63', spot.label);
  };

  const handleActionPad = (pad: ActionPadItem) => {
    if (pad.sound === 'freeze' && activeFilm?.id === 'freeze') {
      setFreezeOverride((prev) => {
        const current = prev !== null ? prev : sceneIdx === 1 || sceneIdx === 3;
        return !current;
      });
    }
    triggerActionSound(pad.sound, pad.noteIndex);
    triggerVisualFeedback(pad.x, pad.y, pad.color, pad.label);
  };

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!activeFilm) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 640;
    const relY = ((e.clientY - rect.top) / rect.height) * 360;
    playXylophoneNote(noteSeqRef.current++, settings.soundEnabled);
    triggerVisualFeedback(relX, relY, activeFilm.accentColor || '#2C6E63', singMode ? 'La la la!' : 'Hej!');
  };

  const playScene = (film: FilmItem, idx: number, autoContinue: boolean) => {
    clearAutoTimer();
    const scene = film.scenes[idx];
    if (!scene) return;
    setSceneIdx(idx);
    setFreezeOverride(null);
    setFilmComplete(false);
    setIsPlaying(autoContinue);
    playSceneFoley(getSceneFoley(film.id, idx), soundRef.current);

    playVoiceClip(
      scene.audioKey,
      voiceRef.current,
      scene.text,
      undefined,
      () => {
        if (!autoContinue || !isPlayingRef.current) return;
        if (activeFilmRef.current?.id !== film.id) return;

        autoAdvanceRef.current = window.setTimeout(() => {
          autoAdvanceRef.current = null;
          if (!isPlayingRef.current || activeFilmRef.current?.id !== film.id) return;
          if (idx < film.scenes.length - 1) {
            playScene(film, idx + 1, true);
          } else {
            setIsPlaying(false);
            setFilmComplete(true);
            playSoftChord(soundRef.current);
            onFilmFinished();
          }
        }, voiceRef.current ? 1100 : 4800);
      }
    );
  };

  const handleOpenFilm = (film: FilmItem) => {
    clearAutoTimer();
    setActiveFilm(film);
    setTapCount(0);
    setFreezeOverride(null);
    setSingMode(film.category === 'sang');
    playSoftNote(2, settings.soundEnabled, 0.06);
    playScene(film, 0, true);
  };

  const handleCloseFilm = () => {
    clearAutoTimer();
    stopSingAlongLoop();
    stopSpeech();
    setSingMode(false);
    setIsPlaying(false);
    setFilmComplete(false);
    setActiveFilm(null);
    playSoftNote(0, settings.soundEnabled, 0.055);
  };

  const handleTogglePlay = () => {
    if (!activeFilm) return;
    if (isPlaying) {
      clearAutoTimer();
      stopSpeech();
      setIsPlaying(false);
    } else {
      const nextStart = filmComplete ? 0 : sceneIdx;
      playScene(activeFilm, nextStart, true);
    }
  };

  const getThumbnailScene = (filmId: FilmItem['id']): number => {
    switch (filmId) {
      case 'sock': return 3;
      case 'pancake': return 2;
      case 'owl': return 1;
      case 'frog': return 3;
      case 'fox': return 2;
      case 'weather': return 4;
      case 'dance': return 2;
      case 'moon': return 4;
      case 'band': return 4;
      case 'clap': return 1;
      case 'rainbowsong': return 3;
      case 'freeze': return 1;
      default: return 1;
    }
  };

  const filteredFilms =
    category === 'alla' ? FILMS : FILMS.filter((f) => f.category === category);

  if (activeFilm) {
    const currentScene = activeFilm.scenes[sceneIdx];
    const actionPads = getActionPads(activeFilm.id);

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCloseFilm}
            className="px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Alla filmer</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--teal)' }}>
              Klick & bus: {tapCount}
            </span>
            <span className="text-sm" style={{ color: 'var(--ink-muted)' }}>
              {activeFilm.categoryLabel}
            </span>
          </div>
        </div>

        <section
          className="rounded-3xl border overflow-hidden"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          {/* Interactive Cinema Stage */}
          <div
            onClick={handleStageTap}
            role="button"
            tabIndex={0}
            aria-label="Tryck på figurerna och sakerna i filmen för att leka och spela ljud"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                playXylophoneNote(noteSeqRef.current++, settings.soundEnabled);
                triggerVisualFeedback(320, 180, activeFilm.accentColor, singMode ? 'La la la!' : 'Hej!');
              }
            }}
            className={`aspect-[16/9] max-h-[440px] w-full relative overflow-hidden cursor-pointer select-none ${
              !settings.reduceMotion && isBoinging ? 'anim-tap-boing' : ''
            }`}
          >
            <div
              key={`${activeFilm.id}-${currentScene.index}`}
              className={`w-full h-full ${
                settings.reduceMotion
                  ? ''
                  : sceneIdx % 2 === 0
                  ? 'animate-film-scene-a'
                  : 'animate-film-scene-b'
              }`}
            >
              <FilmStageArt
                filmId={activeFilm.id}
                sceneIndex={currentScene.index}
                reduceMotion={settings.reduceMotion}
                isPlaying={isPlaying || singMode}
                singMode={singMode}
                danceFreezeOverride={freezeOverride}
                bursts={bursts}
                speechPop={speechPop}
                onHotspotClick={handleHotspot}
              />
            </div>

            <div
              className="pointer-events-none absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm"
              style={{ backgroundColor: 'rgba(255, 252, 246, 0.85)', color: 'var(--ink)' }}
            >
              Tryck på figurerna i filmen!
            </div>
          </div>

          {/* Interactive Song & Dance Play Bar */}
          <div
            className="px-4 py-3.5 border-b flex flex-wrap items-center justify-center gap-2.5"
            style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--line)' }}
          >
            <button
              type="button"
              onClick={() => setSingMode((s) => !s)}
              className="px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
              style={{
                backgroundColor: singMode ? 'var(--amber)' : 'var(--surface)',
                color: singMode ? '#fffcf6' : 'var(--ink)',
                border: `1.5px solid ${singMode ? 'var(--amber)' : 'var(--line)'}`,
              }}
            >
              <Music className="w-4 h-4" />
              <span>{singMode ? 'Stoppa melodi' : 'Spela melodi'}</span>
            </button>

            {actionPads.map((pad) => (
              <button
                key={pad.label}
                type="button"
                onClick={() => handleActionPad(pad)}
                className="px-4 py-2.5 rounded-2xl text-sm font-bold text-[#fffcf6] cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
                style={{ backgroundColor: pad.color }}
              >
                {pad.label}
              </button>
            ))}
          </div>

          {/* Subtitle & Controls */}
          <div className="p-5 md:p-7 space-y-5">
            <div className="space-y-1.5 text-center max-w-2xl mx-auto">
              <div className="text-sm font-semibold" style={{ color: 'var(--ink-muted)' }}>
                {activeFilm.title} · Scen {sceneIdx + 1} av {activeFilm.scenes.length}
              </div>
              <p
                className="text-xl md:text-2xl font-semibold leading-snug min-h-[3.25rem]"
                style={{ color: 'var(--ink)' }}
              >
                {currentScene.text}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2.5 max-w-md mx-auto">
              {activeFilm.scenes.map((scene, idx) => (
                <button
                  key={scene.index}
                  type="button"
                  onClick={() => playScene(activeFilm, idx, isPlaying)}
                  aria-label={`Hoppa till scen ${scene.index}`}
                  className="flex-1 h-3 rounded-full cursor-pointer transition-colors"
                  style={{
                    backgroundColor:
                      idx < sceneIdx
                        ? 'var(--moss)'
                        : idx === sceneIdx
                        ? 'var(--teal)'
                        : 'var(--surface-soft)',
                  }}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={sceneIdx === 0}
                onClick={() => playScene(activeFilm, Math.max(0, sceneIdx - 1), false)}
                className="px-4 py-3 rounded-2xl border text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                <SkipBack className="w-4 h-4" />
                <span>Föregående</span>
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                className="px-7 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: 'var(--teal)' }}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                <span>{filmComplete ? 'Spela igen' : isPlaying ? 'Pausa' : 'Spela'}</span>
              </button>

              <button
                type="button"
                disabled={sceneIdx === activeFilm.scenes.length - 1}
                onClick={() => playScene(activeFilm, Math.min(activeFilm.scenes.length - 1, sceneIdx + 1), false)}
                className="px-4 py-3 rounded-2xl border text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                <span>Nästa</span>
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => playScene(activeFilm, 0, true)}
                className="px-4 py-3 rounded-2xl border text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                style={{ borderColor: 'var(--line)', color: 'var(--ink-muted)' }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Från början</span>
              </button>
            </div>

            {filmComplete && (
              <div
                role="status"
                className="max-w-lg mx-auto rounded-2xl p-4 text-center text-base font-semibold"
                style={{ backgroundColor: 'var(--moss-soft)', color: 'var(--moss)' }}
              >
                Snipp snapp snut, nu var filmen slut! Ett biomärke sparades i Min bok.
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Skogsbiografen · {FILMS.length} interaktiva filmer med sång, dans & röst
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1" style={{ color: 'var(--ink)' }}>
            Filmer, sång & dans
          </h1>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl border self-start md:self-auto"
          style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--line)' }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                playSoftNote(0, settings.soundEnabled, 0.055);
              }}
              className="px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: category === cat.id ? 'var(--surface)' : 'transparent',
                color: category === cat.id ? 'var(--ink)' : 'var(--ink-muted)',
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredFilms.map((film) => (
          <button
            key={film.id}
            type="button"
            onClick={() => handleOpenFilm(film)}
            className="group text-left rounded-3xl border overflow-hidden flex flex-col cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
          >
            <div className="aspect-[16/10] w-full overflow-hidden">
              <FilmStageArt
                filmId={film.id}
                sceneIndex={getThumbnailScene(film.id)}
                reduceMotion={true}
                isThumbnail={true}
              />
            </div>

            <div className="p-4 flex-1 flex flex-col gap-1.5">
              <div className="text-xs font-semibold" style={{ color: film.category === 'sang' ? 'var(--amber)' : 'var(--ink-muted)' }}>
                {film.categoryLabel} · Interaktiv
              </div>
              <h2 className="font-display text-lg font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                {film.title}
              </h2>
              <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--ink-muted)' }}>
                {film.subtitle}
              </p>
              <div
                className="pt-2.5 mt-1 border-t flex items-center justify-between text-sm font-semibold"
                style={{ borderColor: 'var(--line)', color: 'var(--teal)' }}
              >
                <span>{film.category === 'sang' ? 'Sjung & dansa' : 'Se & lek'}</span>
                {film.category === 'sang' ? <Music className="w-4 h-4" /> : <Film className="w-4 h-4" />}
              </div>
            </div>
          </button>
        ))}
      </section>

      <div className="pt-2">
        <button
          type="button"
          onClick={onBackHome}
          className="px-5 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer"
          style={{ borderColor: 'var(--line)', color: 'var(--ink-muted)' }}
        >
          Tillbaka till Bumos hus
        </button>
      </div>
    </div>
  );
}
