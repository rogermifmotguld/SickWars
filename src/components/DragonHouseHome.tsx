import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { ProgressState, RoomId, SensorySettings } from '../types';
import { STICKER_COLLECTION } from '../data/content';
import { SensoryBar } from './SensoryBar';
import { playSoftNote, playVoiceClip } from '../utils/audio';

interface DragonHouseHomeProps {
  onSelectRoom: (room: RoomId) => void;
  settings: SensorySettings;
  onChangeSettings: (next: Partial<SensorySettings>) => void;
  progress: ProgressState;
}

function AnimPart({
  x = 0,
  y = 0,
  scale = 1,
  className = '',
  style,
  children,
}: {
  x?: number;
  y?: number;
  scale?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g className={className} style={style}>
        {children}
      </g>
    </g>
  );
}

export function DragonHouseHome({
  onSelectRoom,
  settings,
  onChangeSettings,
  progress,
}: DragonHouseHomeProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [bumoSpeech, setBumoSpeech] = useState<string | null>(null);
  const [bumoHop, setBumoHop] = useState(false);
  const animate = !settings.reduceMotion;

  const handleEnterRoom = (room: RoomId, noteIdx = 2) => {
    playSoftNote(noteIdx, settings.soundEnabled, 0.06);
    onSelectRoom(room);
  };

  const handleTapBumo = () => {
    playSoftNote(4, settings.soundEnabled, 0.07);
    setBumoHop(false);
    setBumoSpeech('Hej kompis! Välj ett rum!');
    window.requestAnimationFrame(() => setBumoHop(true));
    window.setTimeout(() => setBumoHop(false), 650);
    window.setTimeout(() => setBumoSpeech(null), 2400);
    playVoiceClip(
      'greet_home',
      settings.voiceEnabled,
      'Hej kompis! Välkommen till Skogsgläntan.'
    );
  };

  return (
    <div className="space-y-4">
      {/* The entire front screen IS Bumo's interactive cutaway woodland house */}
      <div
        className="rounded-3xl border overflow-hidden shadow-sm relative"
        style={{ backgroundColor: '#DCECF2', borderColor: 'var(--line)' }}
      >
        <svg
          viewBox="0 0 960 560"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Bumos hus. Tryck på ett rum för att öppna filmer, sång och dans, räkna, bokstäver, känslor, andas eller min bok."
        >
          <defs>
            <linearGradient id="house-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CEE4EE" />
              <stop offset="68%" stopColor="#F5F1E3" />
              <stop offset="100%" stopColor="#DCE8D2" />
            </linearGradient>
            <linearGradient id="roof-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C86A56" />
              <stop offset="100%" stopColor="#A34D3C" />
            </linearGradient>
          </defs>

          {/* Sky */}
          <rect width="960" height="560" fill="url(#house-sky)" />

          {/* Sun smiling softly */}
          <AnimPart x={846} y={84} className={animate ? 'anim-sun-spin' : ''}>
            <circle cx="0" cy="0" r="36" fill="#F0C775" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="-47"
                x2="0"
                y2="-58"
                stroke="#E0A53C"
                strokeWidth="4.5"
                strokeLinecap="round"
                transform={`rotate(${deg})`}
              />
            ))}
          </AnimPart>

          {/* Soft drifting clouds */}
          <AnimPart x={142} y={76} className={animate ? 'anim-cloud-drift' : ''}>
            <g opacity="0.88">
              <ellipse cx="0" cy="0" rx="54" ry="20" fill="#FFFCF6" />
              <ellipse cx="32" cy="-12" rx="34" ry="18" fill="#FFFCF6" />
              <ellipse cx="-26" cy="-8" rx="28" ry="15" fill="#FFFCF6" />
            </g>
          </AnimPart>
          <AnimPart x={720} y={132} className={animate ? 'anim-cloud-drift-slow' : ''}>
            <g opacity="0.82">
              <ellipse cx="0" cy="0" rx="44" ry="16" fill="#FFFCF6" />
              <ellipse cx="22" cy="-10" rx="28" ry="14" fill="#FFFCF6" />
            </g>
          </AnimPart>

          {/* Rolling woodland hills */}
          <path d="M0 400 Q220 350 480 390 T960 374 L960 560 L0 560 Z" fill="#B2CCA0" />
          <path d="M0 448 Q260 420 520 446 T960 434 L960 560 L0 560 Z" fill="#9BB988" />

          {/* Birch & pine trees framing the house */}
          <g opacity="0.9">
            <rect x="64" y="210" width="20" height="220" fill="#EFEBE1" stroke="#B6B0A2" strokeWidth="1.5" />
            <rect x="64" y="250" width="10" height="5" fill="#6E6659" />
            <rect x="74" y="305" width="10" height="5" fill="#6E6659" />
            <circle cx="74" cy="200" r="56" fill="#7FA376" />
            <circle cx="102" cy="224" r="34" fill="#91B484" />
          </g>
          <g opacity="0.9">
            <rect x="870" y="220" width="22" height="220" fill="#EFEBE1" stroke="#B6B0A2" strokeWidth="1.5" />
            <rect x="876" y="275" width="11" height="5" fill="#6E6659" />
            <circle cx="882" cy="206" r="58" fill="#7FA376" />
            <circle cx="848" cy="232" r="36" fill="#6F9463" />
          </g>

          {/* Cozy garden path leading from front door */}
          <path d="M446 476 Q480 518 440 560 L544 560 Q512 518 518 476 Z" fill="#E3D7BD" stroke="#C5B698" strokeWidth="2" />

          {/* Chimney & soft smoke puffs */}
          <rect x="640" y="64" width="44" height="72" rx="4" fill="#8C684C" stroke="#4D3624" strokeWidth="2.5" />
          <rect x="634" y="56" width="56" height="14" rx="4" fill="#A37A58" stroke="#4D3624" strokeWidth="2.5" />
          <AnimPart x={664} y={44} className={animate ? 'anim-chimney-puff' : ''}>
            <circle cx="0" cy="0" r="14" fill="#FFFCF6" opacity="0.82" />
          </AnimPart>
          <AnimPart x={672} y={38} className={animate ? 'anim-chimney-puff' : ''} style={{ animationDelay: '2.1s' }}>
            <circle cx="0" cy="0" r="11" fill="#FFFCF6" opacity="0.72" />
          </AnimPart>

          {/* Outer wooden timber house frame */}
          <rect x="172" y="168" width="616" height="308" rx="18" fill="#F2E7D0" stroke="#7A5A3E" strokeWidth="5" />

          {/* Pitched Nordic red roof */}
          <polygon points="122,182 480,38 838,182" fill="url(#roof-grad)" stroke="#6B3226" strokeWidth="5" strokeLinejoin="round" />
          {/* Roof ridge beam & sign */}
          <rect x="380" y="114" width="200" height="44" rx="16" fill="#FFFCF6" stroke="#7A5A3E" strokeWidth="3.5" />
          <text x="480" y="143" textAnchor="middle" fontFamily="Fredoka" fontSize="24" fontWeight="700" fill="#27302A">
            Bumos hus
          </text>

          {/* Decorative bunting across the eaves */}
          <path d="M168 182 Q480 202 792 182" stroke="#7A5A3E" strokeWidth="2" fill="none" />
          {[220, 285, 350, 415, 545, 610, 675, 740].map((bx, i) => (
            <AnimPart key={bx} x={bx} y={187} className={animate ? 'anim-flutter' : ''} style={{ animationDelay: `${(i % 4) * 0.28}s` }}>
              <polygon points="-12,0 12,0 0,20" fill={['#E6B95C', '#5E9C8E', '#D5736C', '#7CA8BC'][i % 4]} />
            </AnimPart>
          ))}

          {/* Floor & Wall Dividers */}
          <line x1="176" y1="322" x2="784" y2="322" stroke="#7A5A3E" strokeWidth="6" />
          <line x1="480" y1="184" x2="480" y2="322" stroke="#7A5A3E" strokeWidth="6" />
          <line x1="382" y1="322" x2="382" y2="474" stroke="#7A5A3E" strokeWidth="6" />
          <line x1="578" y1="322" x2="578" y2="474" stroke="#7A5A3E" strokeWidth="6" />

          {/* =====================================================
              ROOM 1: ANDAS & VILA (Upper Left — Cozy Loft)
             ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Öppna Andas och vila"
            className="house-room-btn"
            onClick={() => handleEnterRoom('calm', 0)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleEnterRoom('calm', 0);
              }
            }}
          >
            <rect className="house-focus-ring" x="184" y="190" width="286" height="122" rx="12" fill="#DDE9EF" stroke="#8AA7BC" strokeWidth="3" />
            {/* Moon window */}
            <circle cx="242" cy="242" r="30" fill="#2D4154" stroke="#8AA7BC" strokeWidth="3" />
            <circle cx="238" cy="238" r="14" fill="#F2E2B3" />
            <circle cx="244" cy="234" r="11" fill="#2D4154" />
            {/* Cozy cloud pillow bed */}
            <AnimPart x={368} y={268} className={animate ? 'anim-snail-sway' : ''}>
              <ellipse cx="0" cy="0" rx="54" ry="18" fill="#FFFCF6" stroke="#9BB1BD" strokeWidth="2.5" />
              <ellipse cx="-24" cy="-6" rx="22" ry="12" fill="#E9F2F7" />
              <ellipse cx="22" cy="-6" rx="24" ry="12" fill="#E9F2F7" />
            </AnimPart>
            {/* Room Label Banner */}
            <rect x="292" y="202" width="164" height="32" rx="12" fill="#FFFCF6" stroke="#4A7F99" strokeWidth="2" />
            <text x="374" y="224" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#325D73">
              Andas & vila
            </text>
          </g>

          {/* =====================================================
              ROOM 2: SKOGSBIOGRAFEN — FILMER, SÅNG & DANS (Upper Right)
             ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Öppna Skogsbiografen med filmer, sång och dans"
            className="house-room-btn"
            onClick={() => handleEnterRoom('films', 5)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleEnterRoom('films', 5);
              }
            }}
          >
            <rect className="house-focus-ring" x="490" y="190" width="286" height="122" rx="12" fill="#FCEFD6" stroke="#C98A2C" strokeWidth="3" />
            {/* Mini cinema screen with play triangle */}
            <rect x="514" y="216" width="102" height="72" rx="10" fill="#2C6E63" stroke="#7A5A3E" strokeWidth="3" />
            <polygon points="555,238 555,266 581,252" fill="#F0C775" />
            {/* Music notes & little drum */}
            <AnimPart x={656} y={266} className={animate ? 'anim-float-note' : ''}>
              <circle cx="0" cy="0" r="7" fill="#C97B2E" />
              <path d="M6 0 L6 -22 L18 -18 L18 -12 L8 -15" fill="#C97B2E" />
            </AnimPart>
            <AnimPart x={720} y={272} className={animate ? 'anim-hop-fast' : ''}>
              <rect x="-20" y="-10" width="40" height="24" rx="7" fill="#B86B43" stroke="#6E381D" strokeWidth="2" />
              <ellipse cx="0" cy="-10" rx="20" ry="6.5" fill="#F5E6C8" stroke="#6E381D" strokeWidth="2" />
            </AnimPart>
            {/* Room Label Banner */}
            <rect x="624" y="200" width="142" height="34" rx="12" fill="#FFFCF6" stroke="#C98A2C" strokeWidth="2" />
            <text x="695" y="222" textAnchor="middle" fontFamily="Fredoka" fontSize="15" fontWeight="700" fill="#8C591A">
              Filmer & sång
            </text>
          </g>

          {/* =====================================================
              ROOM 3: KÖKET — RÄKNA 1–10 (Lower Left)
             ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Öppna Räkna i köket"
            className="house-room-btn"
            onClick={() => handleEnterRoom('counting', 1)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleEnterRoom('counting', 1);
              }
            }}
          >
            <rect className="house-focus-ring" x="184" y="332" width="188" height="132" rx="12" fill="#DFEADE" stroke="#4D7C52" strokeWidth="3" />
            {/* Wooden counting table */}
            <rect x="208" y="408" width="140" height="14" rx="4" fill="#B89B74" stroke="#6E5536" strokeWidth="2" />
            <rect x="220" y="422" width="12" height="34" fill="#8C6C48" />
            <rect x="324" y="422" width="12" height="34" fill="#8C6C48" />
            {/* 3 Lingonberries on table */}
            <AnimPart x={242} y={396} className={animate ? 'anim-hop' : ''}>
              <circle cx="0" cy="0" r="10" fill="#B84B45" />
            </AnimPart>
            <AnimPart x={278} y={396} className={animate ? 'anim-hop' : ''} style={{ animationDelay: '0.35s' }}>
              <circle cx="0" cy="0" r="10" fill="#C97B2E" />
            </AnimPart>
            <AnimPart x={314} y={396} className={animate ? 'anim-hop' : ''} style={{ animationDelay: '0.7s' }}>
              <circle cx="0" cy="0" r="10" fill="#4D7C52" />
            </AnimPart>
            {/* Room Label */}
            <rect x="210" y="344" width="136" height="32" rx="12" fill="#FFFCF6" stroke="#4D7C52" strokeWidth="2" />
            <text x="278" y="366" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#355939">
              Räkna 1–10
            </text>
          </g>

          {/* =====================================================
              ROOM 4: SAGOHÖRNAN — BOKSTÄVER A–Ö (Lower Center)
             ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Öppna Bokstäver i sagohörnan"
            className="house-room-btn"
            onClick={() => handleEnterRoom('letters', 3)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleEnterRoom('letters', 3);
              }
            }}
          >
            <rect className="house-focus-ring" x="392" y="332" width="176" height="132" rx="12" fill="#F0DFD9" stroke="#A95D4E" strokeWidth="3" />
            {/* Stacked letter blocks */}
            <AnimPart x={432} y={422} className={animate ? 'anim-bob-spin' : ''}>
              <rect x="-22" y="-22" width="44" height="44" rx="10" fill="#FFFCF6" stroke="#A95D4E" strokeWidth="2.5" />
              <text x="0" y="9" textAnchor="middle" fontFamily="Fredoka" fontSize="26" fontWeight="700" fill="#A95D4E">A</text>
            </AnimPart>
            <AnimPart x={480} y={404} className={animate ? 'anim-hop' : ''}>
              <rect x="-22" y="-22" width="44" height="44" rx="10" fill="#E6B95C" stroke="#8C631C" strokeWidth="2.5" />
              <text x="0" y="9" textAnchor="middle" fontFamily="Fredoka" fontSize="26" fontWeight="700" fill="#6E4E15">B</text>
            </AnimPart>
            <AnimPart x={528} y={422} className={animate ? 'anim-bob-spin' : ''} style={{ animationDelay: '0.5s' }}>
              <rect x="-22" y="-22" width="44" height="44" rx="10" fill="#DCEAE6" stroke="#2C6E63" strokeWidth="2.5" />
              <text x="0" y="9" textAnchor="middle" fontFamily="Fredoka" fontSize="26" fontWeight="700" fill="#2C6E63">Ö</text>
            </AnimPart>
            <rect x="412" y="344" width="136" height="32" rx="12" fill="#FFFCF6" stroke="#A95D4E" strokeWidth="2" />
            <text x="480" y="366" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#7A3E33">
              Bokstäver
            </text>
          </g>

          {/* =====================================================
              ROOM 5: MYSHÖRNAN — KÄNSLOR (Lower Right)
             ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Öppna Känslor i myshörnan"
            className="house-room-btn"
            onClick={() => handleEnterRoom('feelings', 4)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleEnterRoom('feelings', 4);
              }
            }}
          >
            <rect className="house-focus-ring" x="588" y="332" width="188" height="132" rx="12" fill="#F5E9CF" stroke="#C98A2C" strokeWidth="3" />
            {/* Cozy sofa + smiling cushion faces */}
            <rect x="616" y="410" width="132" height="34" rx="12" fill="#D98B80" stroke="#8C493F" strokeWidth="2.5" />
            <AnimPart x={652} y={406} className={animate ? 'anim-snail-sway' : ''}>
              <circle cx="0" cy="0" r="18" fill="#E6B95C" stroke="#8C631C" strokeWidth="2" />
              <circle cx="-6" cy="-3" r="2.2" fill="#2E261A" />
              <circle cx="6" cy="-3" r="2.2" fill="#2E261A" />
              <path d="M-6 5 Q0 10 6 5" stroke="#2E261A" strokeWidth="2" fill="none" strokeLinecap="round" />
            </AnimPart>
            <AnimPart x={712} y={406} className={animate ? 'anim-snail-sway' : ''} style={{ animationDelay: '0.6s' }}>
              <circle cx="0" cy="0" r="18" fill="#7FA99D" stroke="#2C5E53" strokeWidth="2" />
              <path d="M-7 -2 Q-4 -6 -1 -2" stroke="#1E352F" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M1 -2 Q4 -6 7 -2" stroke="#1E352F" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M-5 5 Q0 9 5 5" stroke="#1E352F" strokeWidth="2" fill="none" strokeLinecap="round" />
            </AnimPart>
            <rect x="614" y="344" width="136" height="32" rx="12" fill="#FFFCF6" stroke="#C98A2C" strokeWidth="2" />
            <text x="682" y="366" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#8C591A">
              Känslor
            </text>
          </g>

          {/* =====================================================
              GARDEN: SPARKLING POND (Left yard -> Andas & vila)
             ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Gå till dammen för att andas lugnt"
            className="house-room-btn"
            onClick={() => handleEnterRoom('calm', 0)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleEnterRoom('calm', 0);
              }
            }}
          >
            <ellipse cx="102" cy="492" rx="74" ry="26" fill="#7FB0C7" stroke="#4A7F99" strokeWidth="3" />
            <AnimPart x={102} y={492} className={animate ? 'anim-ripple' : ''}>
              <ellipse cx="0" cy="0" rx="52" ry="15" fill="none" stroke="#EBF6FA" strokeWidth="2.5" />
            </AnimPart>
            <text x="102" y="538" textAnchor="middle" fontFamily="Fredoka" fontSize="15" fontWeight="700" fill="#2A4D5E">
              Lugna dammen
            </text>
          </g>

          {/* =====================================================
              GARDEN: MAILBOX / MIN BOK (Right yard -> Sticker book)
             ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Öppna Min bok med ${progress.stickers.length} märken`}
            className="house-room-btn"
            onClick={() => handleEnterRoom('book', 4)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleEnterRoom('book', 4);
              }
            }}
          >
            <rect x="822" y="454" width="12" height="60" fill="#7A5A3E" />
            <rect x="786" y="416" width="84" height="50" rx="12" fill="#C96B59" stroke="#7A3A2E" strokeWidth="3" />
            <rect x="798" y="428" width="60" height="24" rx="7" fill="#FFFCF6" />
            <text x="828" y="445" textAnchor="middle" fontFamily="Fredoka" fontSize="14" fontWeight="700" fill="#7A3A2E">
              {progress.stickers.length}/{STICKER_COLLECTION.length}
            </text>
            <text x="828" y="536" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#27302A">
              Min bok
            </text>
          </g>

          {/* =====================================================
              BUMO WAVING RIGHT OUTSIDE HIS HOUSE!
             ===================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Tryck på Bumo för att höra honom säga hej"
            className="house-room-btn"
            onClick={handleTapBumo}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTapBumo();
              }
            }}
          >
            <AnimPart
              x={480}
              y={476}
              scale={0.86}
              className={bumoHop ? 'anim-hop-fast' : animate ? 'anim-waddle' : ''}
            >
              {/* Wagging tail */}
              <g className={animate ? 'anim-tail-wag' : ''}>
                <path d="M22 46 Q52 44 58 22 Q48 20 34 36 Z" fill="#4D8A7E" stroke="#2D524A" strokeWidth="2.5" />
              </g>
              {/* Waving arm */}
              <ellipse cx="28" cy="4" rx="10" ry="7" transform="rotate(-48 28 4)" fill="#5E9C8E" stroke="#2D524A" strokeWidth="2.2" />
              {/* Body */}
              <ellipse cx="0" cy="30" rx="28" ry="30" fill="#5E9C8E" stroke="#2D524A" strokeWidth="2.5" />
              <ellipse cx="0" cy="36" rx="16" ry="18" fill="#E6E1CF" />
              <ellipse cx="-12" cy="58" rx="9" ry="6" fill="#4D8A7E" stroke="#2D524A" strokeWidth="2" />
              <ellipse cx="12" cy="58" rx="9" ry="6" fill="#4D8A7E" stroke="#2D524A" strokeWidth="2" />
              {/* Scarf */}
              <path d="M-21 6 Q0 18 21 6 Q19 18 0 21 Q-19 18 -21 6 Z" fill="#DEAA47" stroke="#8F671F" strokeWidth="2" />
              {/* Head */}
              <circle cx="0" cy="-12" r="24" fill="#6AA89A" stroke="#2D524A" strokeWidth="2.5" />
              <circle cx="-18" cy="-28" r="7" fill="#6AA89A" stroke="#2D524A" strokeWidth="2" />
              <circle cx="18" cy="-28" r="7" fill="#6AA89A" stroke="#2D524A" strokeWidth="2" />
              <g className={animate ? 'anim-blink' : ''}>
                <circle cx="-8" cy="-14" r="3.2" fill="#23332F" />
                <circle cx="8" cy="-14" r="3.2" fill="#23332F" />
              </g>
              <circle cx="-15" cy="-7" r="4.5" fill="#DF9C8D" fillOpacity="0.65" />
              <circle cx="15" cy="-7" r="4.5" fill="#DF9C8D" fillOpacity="0.65" />
              <path d="M-7 -4 Q0 3 7 -4" stroke="#23332F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </AnimPart>

            {bumoSpeech && (
              <g transform="translate(480, 412)">
                <g className="anim-speech-pop">
                  <rect x="-126" y="-26" width="252" height="44" rx="20" fill="#FFFCF6" stroke="#2C6E63" strokeWidth="3" />
                  <text x="0" y="2" textAnchor="middle" fontFamily="Fredoka" fontSize="18" fontWeight="700" fill="#2C6E63">
                    {bumoSpeech}
                  </text>
                </g>
              </g>
            )}
          </g>
        </svg>
      </div>

      {/* Compact parent helper bar below the house (zero tab clutter!) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-sm font-semibold" style={{ color: 'var(--ink-muted)' }}>
          Tryck på ett rum i Bumos hus eller tryck på Bumo för att höra honom säga hej!
        </p>

        <button
          type="button"
          onClick={() => setShowSettings((s) => !s)}
          className="px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer"
          style={{
            backgroundColor: showSettings ? 'var(--surface-soft)' : 'var(--surface)',
            borderColor: 'var(--line)',
            color: 'var(--ink)',
          }}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>{showSettings ? 'Dölj ljud & vila' : 'Ljud & vila'}</span>
        </button>
      </div>

      {showSettings && (
        <SensoryBar settings={settings} onChange={onChangeSettings} />
      )}
    </div>
  );
}
