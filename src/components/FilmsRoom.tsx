import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, ArrowLeft, Film } from 'lucide-react';
import { FILMS } from '../data/films';
import { FilmCategory, FilmItem, SensorySettings } from '../types';
import { FilmStageArt, StageBurst } from './FilmStageArt';
import { playSceneFoley, playSoftChord, playSoftNote, playVoiceClip, SceneFoleyKind, stopSpeech } from '../utils/audio';

interface FilmsRoomProps {
  settings: SensorySettings;
  onFilmFinished: () => void;
  onBackHome: () => void;
}

const CATEGORIES: { id: FilmCategory; label: string }[] = [
  { id: 'alla', label: 'Alla filmer' },
  { id: 'tokigt', label: 'Tokigt' },
  { id: 'larorikt', label: 'Räkna & ord' },
  { id: 'lugnt', label: 'Lugn & rörelse' },
];

export function FilmsRoom({ settings, onFilmFinished, onBackHome }: FilmsRoomProps) {
  const [category, setCategory] = useState<FilmCategory>('alla');
  const [activeFilm, setActiveFilm] = useState<FilmItem | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0); // 0..3
  const [isPlaying, setIsPlaying] = useState(false);
  const [filmComplete, setFilmComplete] = useState(false);
  const [bursts, setBursts] = useState<StageBurst[]>([]);
  const [isBoinging, setIsBoinging] = useState(false);

  const autoAdvanceRef = useRef<number | null>(null);
  const boingTimerRef = useRef<number | null>(null);
  const burstIdRef = useRef(1);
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
      if (boingTimerRef.current !== null) {
        window.clearTimeout(boingTimerRef.current);
      }
      stopSpeech();
    };
  }, []);

  const getSceneFoley = (filmId: FilmItem['id'], idx: number): SceneFoleyKind => {
    if (filmId === 'frog') return idx >= 1 ? 'plop' : 'hop';
    if (filmId === 'pancake') return idx === 1 ? 'whoosh' : idx === 2 ? 'plop' : 'hop';
    if (filmId === 'weather') return idx === 2 ? 'splash' : idx === 3 ? 'chime' : 'puff';
    if (filmId === 'moon') return idx === 2 ? 'puff' : 'chime';
    if (filmId === 'dance') return idx === 1 ? 'whoosh' : 'hop';
    if (filmId === 'fox') return idx === 2 ? 'plop' : 'hop';
    if (filmId === 'owl') return idx === 0 ? 'whoosh' : idx >= 2 ? 'puff' : 'hop';
    return idx === 2 ? 'hop' : 'plop';
  };

  const playScene = (film: FilmItem, idx: number, autoContinue: boolean) => {
    clearAutoTimer();
    const scene = film.scenes[idx];
    if (!scene) return;
    setSceneIdx(idx);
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
    playSoftNote(2, settings.soundEnabled, 0.06);
    playScene(film, 0, true);
  };

  const handleCloseFilm = () => {
    clearAutoTimer();
    stopSpeech();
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

  const triggerBurstAt = (relX: number, relY: number) => {
    if (!activeFilm) return;
    const id = burstIdRef.current++;
    const color = activeFilm.accentColor || '#2C6E63';

    setBursts((prev) => [...prev.slice(-4), { id, x: relX, y: relY, color }]);
    setIsBoinging(false);
    if (boingTimerRef.current !== null) {
      window.clearTimeout(boingTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setIsBoinging(true);
      boingTimerRef.current = window.setTimeout(() => {
        setIsBoinging(false);
        boingTimerRef.current = null;
      }, 400);
    });
    playSceneFoley(getSceneFoley(activeFilm.id, sceneIdx), settings.soundEnabled);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 700);
  };

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 640;
    const relY = ((e.clientY - rect.top) / rect.height) * 360;
    triggerBurstAt(relX, relY);
  };

  const getThumbnailScene = (filmId: FilmItem['id']): number => {
    switch (filmId) {
      case 'sock':
        return 3;
      case 'pancake':
        return 2;
      case 'owl':
        return 1;
      case 'frog':
        return 3;
      case 'fox':
        return 2;
      case 'weather':
        return 4;
      case 'dance':
        return 2;
      case 'moon':
        return 4;
      default:
        return 1;
    }
  };

  const filteredFilms =
    category === 'alla' ? FILMS : FILMS.filter((f) => f.category === category);

  if (activeFilm) {
    const currentScene = activeFilm.scenes[sceneIdx];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleCloseFilm}
            className="px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Alla filmer</span>
          </button>

          <div className="text-sm font-semibold" style={{ color: 'var(--ink-muted)' }}>
            {activeFilm.categoryLabel} · {activeFilm.lesson}
          </div>
        </div>

        <section
          className="rounded-3xl border overflow-hidden"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          {/* Cinema Stage (interactive tap-for-bounce!) */}
          <div
            onClick={handleStageTap}
            role="button"
            tabIndex={0}
            aria-label="Tryck på bilden för ett glatt hopp och mjukt ljud"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerBurstAt(320, 180);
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
                isPlaying={isPlaying}
                bursts={bursts}
              />
            </div>
            <div
              className="pointer-events-none absolute bottom-3 right-3 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm"
              style={{ backgroundColor: 'rgba(255, 252, 246, 0.78)', color: 'var(--ink)' }}
            >
              Tryck i filmen!
            </div>
          </div>

          {/* Subtitle & Controls */}
          <div className="p-6 md:p-8 space-y-6">
            <div className="space-y-2 text-center max-w-2xl mx-auto">
              <div className="text-sm font-semibold" style={{ color: 'var(--ink-muted)' }}>
                {activeFilm.title} · Scen {sceneIdx + 1} av {activeFilm.scenes.length}
              </div>
              <p
                className="text-xl md:text-2xl font-semibold leading-snug min-h-[3.5rem]"
                style={{ color: 'var(--ink)' }}
              >
                {currentScene.text}
              </p>
            </div>

            {/* Predictable clickable scene bars */}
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

            {/* Player buttons */}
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
            Skogsbiografen · 8 korta sagofilmer med uppläsning
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1" style={{ color: 'var(--ink)' }}>
            Roliga & lugna filmer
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

      {/* Shelf of 8 Fictional Bolibompa-style Mini-Films */}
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
              <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {film.categoryLabel} · 4 scener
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
                <span>Se filmen</span>
                <Film className="w-4 h-4" />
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
          Tillbaka till Gläntan
        </button>
      </div>
    </div>
  );
}
