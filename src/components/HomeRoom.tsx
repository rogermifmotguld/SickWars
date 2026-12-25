import React, { useState } from 'react';
import { Volume2, ArrowRight } from 'lucide-react';
import heroBumoImg from '../assets/images/hero_bumo_glade_1798178598650.jpg';
import roomCountingImg from '../assets/images/room_counting_1798178599780.jpg';
import roomLettersImg from '../assets/images/room_letters_1798178600496.jpg';
import roomFeelingsImg from '../assets/images/room_feelings_1798178600919.jpg';
import roomCalmImg from '../assets/images/room_calm_1798178600435.jpg';
import { ProgressState, RoomId, SensorySettings } from '../types';
import { SensoryBar } from './SensoryBar';
import { FilmStageArt } from './FilmStageArt';
import { STICKER_COLLECTION } from '../data/content';
import { playSoftNote, playVoiceClip } from '../utils/audio';

interface HomeRoomProps {
  onSelectRoom: (room: RoomId) => void;
  settings: SensorySettings;
  onChangeSettings: (next: Partial<SensorySettings>) => void;
  progress: ProgressState;
}

interface RoomCardDef {
  id: RoomId;
  title: string;
  meta: string;
  description: string;
  image: string;
  alt: string;
  accentBg: string;
  accentText: string;
  cta: string;
}

const ROOM_CARDS: RoomCardDef[] = [
  {
    id: 'counting',
    title: 'Räkna',
    meta: 'Tal 1–10 · Lingon & ekollon',
    description: 'Tryck på ett föremål i taget och lyssna på mjuka toner medan vi räknar tillsammans.',
    image: roomCountingImg,
    alt: 'Birch tray with lingonberries, acorns, and river pebbles',
    accentBg: 'var(--moss-soft)',
    accentText: 'var(--moss)',
    cta: 'Öppna Räkna',
  },
  {
    id: 'letters',
    title: 'Bokstäver',
    meta: 'A–Ö · Ljud & ord',
    description: 'Tydliga bokstäver som läses upp lugnt. Utforska alfabetet eller lek hitta bokstaven.',
    image: roomLettersImg,
    alt: 'Open storybook next to wooden blocks and a robin',
    accentBg: 'var(--berry-soft)',
    accentText: 'var(--berry)',
    cta: 'Öppna Bokstäver',
  },
  {
    id: 'feelings',
    title: 'Känslor',
    meta: '6 känslor · Kroppssignaler',
    description: 'Öva på att känna igen glad, lugn, ledsen, arg, trött och pirrig med enkla tips.',
    image: roomFeelingsImg,
    alt: 'Hedgehog, owl, and little dragon resting on a soft knitted blanket',
    accentBg: 'var(--amber-soft)',
    accentText: 'var(--amber)',
    cta: 'Öppna Känslor',
  },
  {
    id: 'calm',
    title: 'Andas & vila',
    meta: 'Lugn paus · Dammen & regn',
    description: 'Följ den långsamma andningscirkeln eller skapa stilla ringar på vattnet.',
    image: roomCalmImg,
    alt: 'Calm forest pond with gentle water ripples and floating dandelion seeds',
    accentBg: 'var(--sky-soft)',
    accentText: 'var(--sky)',
    cta: 'Öppna Andas',
  },
];

function StoryImage({ src, alt, fallbackLabel }: { src: string; alt: string; fallbackLabel: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="w-full h-full flex items-center justify-center p-6 text-center"
        style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--ink-muted)' }}
      >
        <span className="font-display text-lg font-semibold">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover"
    />
  );
}

export function HomeRoom({ onSelectRoom, settings, onChangeSettings, progress }: HomeRoomProps) {
  const greetChild = () => {
    playSoftNote(2, settings.soundEnabled, 0.06);
    playVoiceClip(
      'greet_home',
      settings.voiceEnabled,
      'Hej kompis! Välkommen till Skogsgläntan.'
    );
  };

  return (
    <div className="space-y-10 md:space-y-12">
      {/* Calm 2-column Hero Split */}
      <section
        className="rounded-3xl border overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <div className="lg:col-span-7 p-7 md:p-10 lg:p-12 flex flex-col justify-center gap-6">
          <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--ink-muted)' }}>
            <span>Skogsgläntan</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{progress.stickers.length} av {STICKER_COLLECTION.length} märken</span>
          </div>

          <h1
            className="text-4xl md:text-5xl font-bold leading-tight tracking-tight"
            style={{ color: 'var(--ink)', textWrap: 'balance' }}
          >
            Hej! Vad vill du göra i dag?
          </h1>

          <p className="text-lg leading-relaxed max-w-xl" style={{ color: 'var(--ink-muted)' }}>
            Här leker vi och lär oss tillsammans med Bumo i din egen takt. Det finns ingen klocka som skyndar på och du kan alltid ta en lugn paus vid dammen.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onSelectRoom('calm')}
              className="px-6 py-3.5 rounded-2xl text-base font-semibold text-[#fffcf6] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--teal)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--teal-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--teal)';
              }}
            >
              <span>Börja andas lugnt</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={greetChild}
              className="px-5 py-3.5 rounded-2xl text-base font-semibold border flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            >
              <Volume2 className="w-4 h-4" />
              <span>Lyssna på Bumo</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[260px] lg:min-h-full relative overflow-hidden">
          <div className="w-full h-full aspect-[4/3] lg:aspect-auto">
            <StoryImage
              src={heroBumoImg}
              alt="Bumo the gentle teal woodland dragon wearing a yellow knitted scarf in a birch meadow"
              fallbackLabel="Bumo i skogsgläntan"
            />
          </div>
        </div>
      </section>

      {/* Four Clear, Predictable Room Choices */}
      <section aria-labelledby="rooms-heading" className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="rooms-heading" className="text-2xl md:text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Välj ett rum
          </h2>
          <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Fyra lugna platser att upptäcka
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ROOM_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectRoom(card.id)}
              className="group text-left rounded-3xl border overflow-hidden transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer flex flex-col"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <StoryImage src={card.image} alt={card.alt} fallbackLabel={card.title} />
              </div>

              <div className="p-6 flex-1 flex flex-col gap-2.5">
                <div className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  {card.meta}
                </div>
                <h3 className="text-2xl font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                  {card.title}
                </h3>
                <p className="text-base leading-relaxed flex-1" style={{ color: 'var(--ink-muted)' }}>
                  {card.description}
                </p>
                <div
                  className="pt-3 mt-1 border-t flex items-center justify-between text-base font-semibold"
                  style={{ borderColor: 'var(--line)', color: card.accentText }}
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="w-5 h-5 transition-transform duration-150 group-hover:translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Bolibompa-style Storybook Cinema Banner */}
      <section aria-labelledby="films-banner-heading">
        <button
          type="button"
          onClick={() => onSelectRoom('films')}
          className="group w-full text-left rounded-3xl border overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          <div className="md:col-span-5 aspect-[16/9] md:aspect-auto w-full overflow-hidden">
            <FilmStageArt filmId="pancake" sceneIndex={3} reduceMotion={true} isThumbnail={true} />
          </div>
          <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-center gap-3">
            <div className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
              Skogsbiografen · 8 korta filmer med svensk röst
            </div>
            <h2
              id="films-banner-heading"
              className="text-2xl md:text-3xl font-bold leading-snug"
              style={{ color: 'var(--ink)' }}
            >
              Roliga, tokiga och lärorika filmer
            </h2>
            <p className="text-base leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              Titta på Bumos försvunna strumpa, Ivars flygande pannkakor, Gretas blåbärsbubblor och fler lugna sagofilmer.
            </p>
            <div
              className="pt-2 flex items-center gap-2 text-base font-semibold"
              style={{ color: 'var(--teal)' }}
            >
              <span>Öppna Skogsbiografen</span>
              <ArrowRight className="w-5 h-5 transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </div>
        </button>
      </section>

      {/* Sensory Preferences Bar */}
      <SensoryBar settings={settings} onChange={onChangeSettings} />
    </div>
  );
}
