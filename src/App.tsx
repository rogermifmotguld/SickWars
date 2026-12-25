import React, { useEffect, useState } from 'react';
import { HomeRoom } from './components/HomeRoom';
import { CountingRoom } from './components/CountingRoom';
import { LettersRoom } from './components/LettersRoom';
import { FeelingsRoom } from './components/FeelingsRoom';
import { FilmsRoom } from './components/FilmsRoom';
import { CalmRoom } from './components/CalmRoom';
import { StickerBook } from './components/StickerBook';
import { ProgressState, RoomId, SensorySettings } from './types';
import { STICKER_COLLECTION } from './data/content';
import { playSoftNote, setAmbientForestSound, speakSwedish, stopSpeech } from './utils/audio';

const ROOM_GREETINGS: Record<RoomId, string> = {
  home: 'Skogsgläntan. Välj ett rum i din egen takt.',
  counting: 'Räkna med Bumo. Tryck lugnt på sakerna.',
  letters: 'Bokstäver och ljud. Tryck på en bokstav för att lyssna.',
  feelings: 'Känslor och vänner. Alla känslor får finnas.',
  films: 'Skogsbiografen. Välj en rolig eller lugn film.',
  calm: 'Stilla dammen. Ta en lugn paus och andas sakta.',
  book: 'Min bok. Här finns alla dina naturmärken.',
};

const SETTINGS_KEY = 'skogsglantan_settings_v1';
const PROGRESS_KEY = 'skogsglantan_progress_v1';

const DEFAULT_SETTINGS: SensorySettings = {
  soundEnabled: true,
  voiceEnabled: true,
  reduceMotion: false,
  calmColors: false,
  ambientRain: false,
  ambientVolume: 0.45,
};

const DEFAULT_PROGRESS: ProgressState = {
  stickers: [],
  countingRounds: 0,
  letterRounds: 0,
  feelingRounds: 0,
  calmBreaths: 0,
  filmsWatched: 0,
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { id: RoomId; label: string }[] = [
  { id: 'home', label: 'Gläntan' },
  { id: 'films', label: 'Filmer' },
  { id: 'counting', label: 'Räkna' },
  { id: 'letters', label: 'Bokstäver' },
  { id: 'feelings', label: 'Känslor' },
  { id: 'calm', label: 'Andas' },
];

export function App() {
  const [room, setRoom] = useState<RoomId>('home');
  const [settings, setSettings] = useState<SensorySettings>(() =>
    loadFromStorage(SETTINGS_KEY, DEFAULT_SETTINGS)
  );
  const [progress, setProgress] = useState<ProgressState>(() =>
    loadFromStorage(PROGRESS_KEY, DEFAULT_PROGRESS)
  );

  // Sync preferences to localStorage and document root classes
  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
    const root = document.documentElement;
    root.classList.toggle('calm-colors', settings.calmColors);
    root.classList.toggle('reduce-motion', settings.reduceMotion);
  }, [settings]);

  // Sync progress to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  // Sync soft ambient forest rain
  useEffect(() => {
    setAmbientForestSound(settings.ambientRain, settings.ambientVolume);
    return () => {
      // keep ambient playing across rooms, only stops when unmounted or toggled off
    };
  }, [settings.ambientRain, settings.ambientVolume]);

  const handleSelectRoom = (next: RoomId) => {
    const noteIndex: Record<RoomId, number> = {
      home: 0,
      counting: 1,
      letters: 2,
      feelings: 3,
      films: 4,
      calm: 5,
      book: 6,
    };
    playSoftNote(noteIndex[next], settings.soundEnabled, 0.08);
    if (settings.voiceEnabled) {
      speakSwedish(ROOM_GREETINGS[next], true);
    } else {
      stopSpeech();
    }
    setRoom(next);
    window.scrollTo({ top: 0, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
  };

  const handleChangeSettings = (patch: Partial<SensorySettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const awardNextStickerForPrefix = (prefix: string) => {
    setProgress((prev) => {
      const nextUnowned = STICKER_COLLECTION.find(
        (s) => s.id.startsWith(prefix) && !prev.stickers.includes(s.id)
      );
      const nextStickers = nextUnowned ? [...prev.stickers, nextUnowned.id] : prev.stickers;
      return {
        ...prev,
        stickers: nextStickers,
        countingRounds: prefix === 'count-' ? prev.countingRounds + 1 : prev.countingRounds,
        letterRounds: prefix === 'letter-' ? prev.letterRounds + 1 : prev.letterRounds,
        feelingRounds: prefix === 'feel-' ? prev.feelingRounds + 1 : prev.feelingRounds,
        calmBreaths: prefix === 'calm-' ? prev.calmBreaths + 1 : prev.calmBreaths,
        filmsWatched: prefix === 'film-' ? (prev.filmsWatched || 0) + 1 : (prev.filmsWatched || 0),
      };
    });
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    playSoftNote(0, settings.soundEnabled, 0.075);
    speakSwedish('Nu är boken rensad och redo för nya märken.', settings.voiceEnabled);
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--canvas)' }}>
      {/* Clean 3-zone Top Bar Contract */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-6">
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={() => handleSelectRoom('home')}
            className="font-display text-2xl font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: 'var(--teal)' }}
          >
            Skogsgläntan
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Rum" className="hidden md:flex items-center gap-6 text-[15px] font-semibold">
            {NAV_ITEMS.map((item) => {
              const active = room === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectRoom(item.id)}
                  className="py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--teal)' : 'transparent',
                    color: active ? 'var(--teal)' : 'var(--ink-muted)',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => handleSelectRoom('book')}
            className="px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors tabular-nums"
            style={{
              backgroundColor: room === 'book' ? 'var(--teal-hover)' : 'var(--teal)',
              color: '#fffcf6',
            }}
          >
            Min bok ({progress.stickers.length})
          </button>
        </div>

        {/* Mobile room strip — compact, single horizontal scroll if narrow */}
        <nav
          aria-label="Rum mobil"
          className="md:hidden border-t px-4 py-2 flex items-center gap-4 overflow-x-auto text-sm font-semibold"
          style={{ borderColor: 'var(--line)' }}
        >
          {NAV_ITEMS.map((item) => {
            const active = room === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectRoom(item.id)}
                className="py-1 border-b-2 whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  borderColor: active ? 'var(--teal)' : 'transparent',
                  color: active ? 'var(--teal)' : 'var(--ink-muted)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 md:px-8 py-8 md:py-10">
        {room === 'home' && (
          <HomeRoom
            onSelectRoom={handleSelectRoom}
            settings={settings}
            onChangeSettings={handleChangeSettings}
            progress={progress}
          />
        )}

        {room === 'counting' && (
          <CountingRoom
            settings={settings}
            onCompleteSet={() => awardNextStickerForPrefix('count-')}
            onBackHome={() => handleSelectRoom('home')}
          />
        )}

        {room === 'letters' && (
          <LettersRoom
            settings={settings}
            onCompleteSet={() => awardNextStickerForPrefix('letter-')}
            onBackHome={() => handleSelectRoom('home')}
          />
        )}

        {room === 'feelings' && (
          <FeelingsRoom
            settings={settings}
            onCompleteSet={() => awardNextStickerForPrefix('feel-')}
            onBackHome={() => handleSelectRoom('home')}
          />
        )}

        {room === 'films' && (
          <FilmsRoom
            settings={settings}
            onFilmFinished={() => awardNextStickerForPrefix('film-')}
            onBackHome={() => handleSelectRoom('home')}
          />
        )}

        {room === 'calm' && (
          <CalmRoom
            settings={settings}
            onChangeSettings={handleChangeSettings}
            onCompleteBreathSet={() => awardNextStickerForPrefix('calm-')}
          />
        )}

        {room === 'book' && (
          <StickerBook
            progress={progress}
            settings={settings}
            onResetProgress={handleResetProgress}
            onSelectRoom={handleSelectRoom}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="max-w-6xl w-full mx-auto px-5 md:px-8 py-6 border-t flex flex-wrap items-center justify-between gap-2 text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink-muted)' }}>
        <span>Skogsgläntan · Byggd för lugn lek och nyfikenhet</span>
        <span>Allt sparas lokalt på den här enheten</span>
      </footer>
    </div>
  );
}

export default App;
