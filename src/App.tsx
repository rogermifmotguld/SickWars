import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { DragonHouseHome } from './components/DragonHouseHome';
import { CountingRoom } from './components/CountingRoom';
import { LettersRoom } from './components/LettersRoom';
import { FeelingsRoom } from './components/FeelingsRoom';
import { FilmsRoom } from './components/FilmsRoom';
import { CalmRoom } from './components/CalmRoom';
import { StickerBook } from './components/StickerBook';
import { RoomDoors } from './components/RoomDoors';
import { ProgressState, RoomId, SensorySettings } from './types';
import { STICKER_COLLECTION } from './data/content';
import { playDoorOpen, playSoftNote, setAmbientForestSound, speakSwedish, stopSpeech } from './utils/audio';

const ROOM_GREETINGS: Record<RoomId, string> = {
  home: 'Välkommen till Bumos hus.',
  counting: 'Räkna med Bumo.',
  letters: 'Bokstäver och ljud.',
  feelings: 'Känslor och vänner.',
  films: 'Skogsbiografen.',
  calm: 'Andas och vila.',
  book: 'Min bok.',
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

export function App() {
  const [room, setRoom] = useState<RoomId>('home');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [settings, setSettings] = useState<SensorySettings>(() =>
    loadFromStorage(SETTINGS_KEY, DEFAULT_SETTINGS)
  );
  const [progress, setProgress] = useState<ProgressState>(() =>
    loadFromStorage(PROGRESS_KEY, DEFAULT_PROGRESS)
  );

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

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  useEffect(() => {
    setAmbientForestSound(settings.ambientRain, settings.ambientVolume);
  }, [settings.ambientRain, settings.ambientVolume]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // ignore unsupported fullscreen API
    }
  };

  const handleSelectRoom = (next: RoomId) => {
    playDoorOpen(settings.soundEnabled);
    if (settings.voiceEnabled) {
      speakSwedish(ROOM_GREETINGS[next], true);
    } else {
      stopSpeech();
    }
    setRoom(next);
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

  // HOME = pure full-screen interactive cutaway house (zero header/footer/text around it)
  if (room === 'home') {
    return (
      <DragonHouseHome
        onSelectRoom={handleSelectRoom}
        settings={settings}
        onChangeSettings={handleChangeSettings}
        progress={progress}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />
    );
  }

  // ROOMS = full-screen stage + arched wooden doors at bottom to walk straight into another room
  return (
    <div
      className="h-[100dvh] w-screen flex flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--canvas)' }}
    >
      {/* Tiny floating fullscreen toggle in corner */}
      <button
        type="button"
        onClick={handleToggleFullscreen}
        aria-label={isFullscreen ? 'Avsluta helskärm' : 'Helskärm'}
        className="fixed top-3 right-3 z-40 w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer shadow-sm"
        style={{
          backgroundColor: 'rgba(255, 252, 246, 0.85)',
          borderColor: 'var(--line)',
          color: 'var(--ink)',
        }}
      >
        {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
      </button>

      {/* Full-screen room canvas with doorway zoom-in transition */}
      <main
        key={room}
        className={`flex-1 w-full overflow-y-auto ${settings.reduceMotion ? '' : 'animate-door-enter'} ${
          room === 'films' ? 'px-2 sm:px-4 pt-2 pb-1' : 'px-4 md:px-8 py-4 md:py-6 max-w-6xl mx-auto'
        }`}
      >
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

      {/* Bottom doorway strip: walk straight through another door to change rooms */}
      <footer
        className="shrink-0 border-t"
        style={{ backgroundColor: 'rgba(255, 252, 246, 0.9)', borderColor: 'var(--line)' }}
      >
        <RoomDoors
          currentRoom={room}
          stickerCount={progress.stickers.length}
          onWalkThroughDoor={handleSelectRoom}
        />
      </footer>
    </div>
  );
}

export default App;
