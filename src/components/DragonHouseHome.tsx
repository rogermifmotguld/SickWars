import React, { useState } from 'react';
import { SlidersHorizontal, Maximize2, Minimize2, X } from 'lucide-react';
import { ProgressState, RoomId, SensorySettings } from '../types';
import { STICKER_COLLECTION } from '../data/content';
import { SensoryBar } from './SensoryBar';
import { playDoorOpen, playSoftNote, playVoiceClip } from '../utils/audio';

interface DragonHouseHomeProps {
  onSelectRoom: (room: RoomId) => void;
  settings: SensorySettings;
  onChangeSettings: (next: Partial<SensorySettings>) => void;
  progress: ProgressState;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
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
  isFullscreen,
  onToggleFullscreen,
}: DragonHouseHomeProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [bumoSpeech, setBumoSpeech] = useState<string | null>(null);
  const [bumoHop, setBumoHop] = useState(false);
  const animate = !settings.reduceMotion;

  const handleEnterRoom = (room: RoomId) => {
    playDoorOpen(settings.soundEnabled);
    onSelectRoom(room);
  };

  const handleTapBumo = () => {
    playSoftNote(4, settings.soundEnabled, 0.07);
    setBumoHop(false);
    setBumoSpeech('Hej kompis!');
    window.requestAnimationFrame(() => setBumoHop(true));
    window.setTimeout(() => setBumoHop(false), 650);
    window.setTimeout(() => setBumoSpeech(null), 2200);
    playVoiceClip(
      'greet_home',
      settings.voiceEnabled,
      'Hej kompis! Välkommen till Skogsgläntan.'
    );
  };

  return (
    <div
      className="relative w-screen h-[100dvh] overflow-hidden select-none"
      style={{
        background: 'linear-gradient(180deg, #CEE4EE 0%, #CEE4EE 58%, #9BB988 58%, #9BB988 100%)',
      }}
    >
      {/* Full-bleed edge-to-edge interactive cutaway house */}
      <svg
        viewBox="0 0 960 560"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full block"
        role="img"
        aria-label="Bumos hus"
      >
        <defs>
          <linearGradient id="house-sky-fs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CEE4EE" />
            <stop offset="68%" stopColor="#F5F1E3" />
            <stop offset="100%" stopColor="#DCE8D2" />
          </linearGradient>
          <linearGradient id="roof-grad-fs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C86A56" />
            <stop offset="100%" stopColor="#A34D3C" />
          </linearGradient>
        </defs>

        {/* Extended sky/ground bleed so wide screens have zero seams */}
        <rect x="-1200" y="-400" width="3360" height="820" fill="url(#house-sky-fs)" />
        <rect x="-1200" y="388" width="3360" height="600" fill="#9BB988" />

        {/* Smiling sun */}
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

        {/* Drifting clouds */}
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

        {/* Wide rolling hills */}
        <path d="M-800 400 Q220 342 480 390 T1760 374 L1760 660 L-800 660 Z" fill="#B2CCA0" />
        <path d="M-800 448 Q260 416 520 446 T1760 434 L1760 660 L-800 660 Z" fill="#9BB988" />

        {/* Trees framing the house */}
        <g opacity="0.92">
          <rect x="64" y="210" width="20" height="220" fill="#EFEBE1" stroke="#B6B0A2" strokeWidth="1.5" />
          <rect x="64" y="250" width="10" height="5" fill="#6E6659" />
          <rect x="74" y="305" width="10" height="5" fill="#6E6659" />
          <circle cx="74" cy="200" r="56" fill="#7FA376" />
          <circle cx="102" cy="224" r="34" fill="#91B484" />
        </g>
        <g opacity="0.92">
          <rect x="870" y="220" width="22" height="220" fill="#EFEBE1" stroke="#B6B0A2" strokeWidth="1.5" />
          <rect x="876" y="275" width="11" height="5" fill="#6E6659" />
          <circle cx="882" cy="206" r="58" fill="#7FA376" />
          <circle cx="848" cy="232" r="36" fill="#6F9463" />
        </g>

        {/* Garden path */}
        <path d="M446 476 Q480 518 440 600 L544 600 Q512 518 518 476 Z" fill="#E3D7BD" stroke="#C5B698" strokeWidth="2" />

        {/* Chimney & soft puffs */}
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

        {/* Pitched roof */}
        <polygon points="122,182 480,38 838,182" fill="url(#roof-grad-fs)" stroke="#6B3226" strokeWidth="5" strokeLinejoin="round" />
        <rect x="380" y="114" width="200" height="44" rx="16" fill="#FFFCF6" stroke="#7A5A3E" strokeWidth="3.5" />
        <text x="480" y="143" textAnchor="middle" fontFamily="Fredoka" fontSize="24" fontWeight="700" fill="#27302A">
          Bumos hus
        </text>

        {/* Eaves bunting */}
        <path d="M168 182 Q480 202 792 182" stroke="#7A5A3E" strokeWidth="2" fill="none" />
        {[220, 285, 350, 415, 545, 610, 675, 740].map((bx, i) => (
          <AnimPart key={bx} x={bx} y={187} className={animate ? 'anim-flutter' : ''} style={{ animationDelay: `${(i % 4) * 0.28}s` }}>
            <polygon points="-12,0 12,0 0,20" fill={['#E6B95C', '#5E9C8E', '#D5736C', '#7CA8BC'][i % 4]} />
          </AnimPart>
        ))}

        {/* Room Dividers */}
        <line x1="176" y1="322" x2="784" y2="322" stroke="#7A5A3E" strokeWidth="6" />
        <line x1="480" y1="184" x2="480" y2="322" stroke="#7A5A3E" strokeWidth="6" />
        <line x1="382" y1="322" x2="382" y2="474" stroke="#7A5A3E" strokeWidth="6" />
        <line x1="578" y1="322" x2="578" y2="474" stroke="#7A5A3E" strokeWidth="6" />

        {/* ROOM 1: ANDAS & VILA */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Andas"
          className="house-room-btn"
          onClick={() => handleEnterRoom('calm')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterRoom('calm');
            }
          }}
        >
          <rect className="house-focus-ring" x="184" y="190" width="286" height="122" rx="12" fill="#DDE9EF" stroke="#8AA7BC" strokeWidth="3" />
          <circle cx="242" cy="242" r="30" fill="#2D4154" stroke="#8AA7BC" strokeWidth="3" />
          <circle cx="238" cy="238" r="14" fill="#F2E2B3" />
          <circle cx="244" cy="234" r="11" fill="#2D4154" />
          <AnimPart x={368} y={268} className={animate ? 'anim-snail-sway' : ''}>
            <ellipse cx="0" cy="0" rx="54" ry="18" fill="#FFFCF6" stroke="#9BB1BD" strokeWidth="2.5" />
            <ellipse cx="-24" cy="-6" rx="22" ry="12" fill="#E9F2F7" />
            <ellipse cx="22" cy="-6" rx="24" ry="12" fill="#E9F2F7" />
          </AnimPart>
          {/* Arched door inside room */}
          <path d="M430 312 L430 278 A16 16 0 0 1 462 278 L462 312 Z" fill="#4A7F99" stroke="#2B4E61" strokeWidth="2.5" />
          <circle cx="455" cy="296" r="2.5" fill="#F5E1A4" />
          <rect x="302" y="202" width="128" height="30" rx="12" fill="#FFFCF6" stroke="#4A7F99" strokeWidth="2" />
          <text x="366" y="223" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#325D73">Andas</text>
        </g>

        {/* ROOM 2: FILMER & SÅNG */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Filmer"
          className="house-room-btn"
          onClick={() => handleEnterRoom('films')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterRoom('films');
            }
          }}
        >
          <rect className="house-focus-ring" x="490" y="190" width="286" height="122" rx="12" fill="#FCEFD6" stroke="#C98A2C" strokeWidth="3" />
          <rect x="514" y="216" width="102" height="72" rx="10" fill="#2C6E63" stroke="#7A5A3E" strokeWidth="3" />
          <polygon points="555,238 555,266 581,252" fill="#F0C775" />
          <AnimPart x={652} y={266} className={animate ? 'anim-float-note' : ''}>
            <circle cx="0" cy="0" r="7" fill="#C97B2E" />
            <path d="M6 0 L6 -22 L18 -18 L18 -12 L8 -15" fill="#C97B2E" />
          </AnimPart>
          <AnimPart x={706} y={272} className={animate ? 'anim-hop-fast' : ''}>
            <rect x="-18" y="-10" width="36" height="24" rx="7" fill="#B86B43" stroke="#6E381D" strokeWidth="2" />
            <ellipse cx="0" cy="-10" rx="18" ry="6" fill="#F5E6C8" stroke="#6E381D" strokeWidth="2" />
          </AnimPart>
          {/* Arched door */}
          <path d="M736 312 L736 278 A16 16 0 0 1 768 278 L768 312 Z" fill="#C98A2C" stroke="#7D5417" strokeWidth="2.5" />
          <circle cx="761" cy="296" r="2.5" fill="#F5E1A4" />
          <rect x="624" y="200" width="136" height="32" rx="12" fill="#FFFCF6" stroke="#C98A2C" strokeWidth="2" />
          <text x="692" y="222" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#8C591A">Filmer</text>
        </g>

        {/* ROOM 3: RÄKNA */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Räkna"
          className="house-room-btn"
          onClick={() => handleEnterRoom('counting')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterRoom('counting');
            }
          }}
        >
          <rect className="house-focus-ring" x="184" y="332" width="188" height="132" rx="12" fill="#DFEADE" stroke="#4D7C52" strokeWidth="3" />
          <rect x="206" y="410" width="118" height="14" rx="4" fill="#B89B74" stroke="#6E5536" strokeWidth="2" />
          <rect x="218" y="424" width="10" height="32" fill="#8C6C48" />
          <rect x="302" y="424" width="10" height="32" fill="#8C6C48" />
          <AnimPart x={234} y={398} className={animate ? 'anim-hop' : ''}>
            <circle cx="0" cy="0" r="10" fill="#B84B45" />
          </AnimPart>
          <AnimPart x={265} y={398} className={animate ? 'anim-hop' : ''} style={{ animationDelay: '0.35s' }}>
            <circle cx="0" cy="0" r="10" fill="#C97B2E" />
          </AnimPart>
          <AnimPart x={296} y={398} className={animate ? 'anim-hop' : ''} style={{ animationDelay: '0.7s' }}>
            <circle cx="0" cy="0" r="10" fill="#4D7C52" />
          </AnimPart>
          {/* Arched door */}
          <path d="M332 464 L332 426 A16 16 0 0 1 364 426 L364 464 Z" fill="#4D7C52" stroke="#2F4D32" strokeWidth="2.5" />
          <circle cx="357" cy="446" r="2.5" fill="#F5E1A4" />
          <rect x="214" y="344" width="122" height="30" rx="12" fill="#FFFCF6" stroke="#4D7C52" strokeWidth="2" />
          <text x="275" y="365" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#355939">Räkna</text>
        </g>

        {/* ROOM 4: BOKSTÄVER */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Bokstäver"
          className="house-room-btn"
          onClick={() => handleEnterRoom('letters')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterRoom('letters');
            }
          }}
        >
          <rect className="house-focus-ring" x="392" y="332" width="176" height="132" rx="12" fill="#F0DFD9" stroke="#A95D4E" strokeWidth="3" />
          <AnimPart x={432} y={422} className={animate ? 'anim-bob-spin' : ''}>
            <rect x="-20" y="-20" width="40" height="40" rx="10" fill="#FFFCF6" stroke="#A95D4E" strokeWidth="2.5" />
            <text x="0" y="9" textAnchor="middle" fontFamily="Fredoka" fontSize="24" fontWeight="700" fill="#A95D4E">A</text>
          </AnimPart>
          <AnimPart x={480} y={404} className={animate ? 'anim-hop' : ''}>
            <rect x="-20" y="-20" width="40" height="40" rx="10" fill="#E6B95C" stroke="#8C631C" strokeWidth="2.5" />
            <text x="0" y="9" textAnchor="middle" fontFamily="Fredoka" fontSize="24" fontWeight="700" fill="#6E4E15">B</text>
          </AnimPart>
          <AnimPart x={528} y={422} className={animate ? 'anim-bob-spin' : ''} style={{ animationDelay: '0.5s' }}>
            <rect x="-20" y="-20" width="40" height="40" rx="10" fill="#DCEAE6" stroke="#2C6E63" strokeWidth="2.5" />
            <text x="0" y="9" textAnchor="middle" fontFamily="Fredoka" fontSize="24" fontWeight="700" fill="#2C6E63">Ö</text>
          </AnimPart>
          <rect x="424" y="344" width="112" height="30" rx="12" fill="#FFFCF6" stroke="#A95D4E" strokeWidth="2" />
          <text x="480" y="365" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#7A3E33">A–Ö</text>
        </g>

        {/* ROOM 5: KÄNSLOR */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Känslor"
          className="house-room-btn"
          onClick={() => handleEnterRoom('feelings')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterRoom('feelings');
            }
          }}
        >
          <rect className="house-focus-ring" x="588" y="332" width="188" height="132" rx="12" fill="#F5E9CF" stroke="#C98A2C" strokeWidth="3" />
          <rect x="608" y="410" width="116" height="34" rx="12" fill="#D98B80" stroke="#8C493F" strokeWidth="2.5" />
          <AnimPart x={642} y={406} className={animate ? 'anim-snail-sway' : ''}>
            <circle cx="0" cy="0" r="17" fill="#E6B95C" stroke="#8C631C" strokeWidth="2" />
            <circle cx="-5" cy="-3" r="2.2" fill="#2E261A" />
            <circle cx="5" cy="-3" r="2.2" fill="#2E261A" />
            <path d="M-5 5 Q0 10 5 5" stroke="#2E261A" strokeWidth="2" fill="none" strokeLinecap="round" />
          </AnimPart>
          <AnimPart x={692} y={406} className={animate ? 'anim-snail-sway' : ''} style={{ animationDelay: '0.6s' }}>
            <circle cx="0" cy="0" r="17" fill="#7FA99D" stroke="#2C5E53" strokeWidth="2" />
            <path d="M-6 -2 Q-3 -6 0 -2" stroke="#1E352F" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M1 -2 Q4 -6 7 -2" stroke="#1E352F" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M-5 5 Q0 9 5 5" stroke="#1E352F" strokeWidth="2" fill="none" strokeLinecap="round" />
          </AnimPart>
          {/* Arched door */}
          <path d="M736 464 L736 426 A16 16 0 0 1 768 426 L768 464 Z" fill="#C98A2C" stroke="#7D5417" strokeWidth="2.5" />
          <circle cx="761" cy="446" r="2.5" fill="#F5E1A4" />
          <rect x="618" y="344" width="124" height="30" rx="12" fill="#FFFCF6" stroke="#C98A2C" strokeWidth="2" />
          <text x="680" y="365" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fontWeight="700" fill="#8C591A">Känslor</text>
        </g>

        {/* POND (left garden) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Dammen"
          className="house-room-btn"
          onClick={() => handleEnterRoom('calm')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterRoom('calm');
            }
          }}
        >
          <ellipse cx="102" cy="492" rx="74" ry="26" fill="#7FB0C7" stroke="#4A7F99" strokeWidth="3" />
          <AnimPart x={102} y={492} className={animate ? 'anim-ripple' : ''}>
            <ellipse cx="0" cy="0" rx="52" ry="15" fill="none" stroke="#EBF6FA" strokeWidth="2.5" />
          </AnimPart>
        </g>

        {/* MAILBOX (Min bok) */}
        <g
          role="button"
          tabIndex={0}
          aria-label={`Min bok (${progress.stickers.length})`}
          className="house-room-btn"
          onClick={() => handleEnterRoom('book')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterRoom('book');
            }
          }}
        >
          <rect x="822" y="454" width="12" height="60" fill="#7A5A3E" />
          <rect x="786" y="416" width="84" height="50" rx="12" fill="#2C6E63" stroke="#1B4740" strokeWidth="3" />
          <rect x="798" y="428" width="60" height="24" rx="7" fill="#FFFCF6" />
          <text x="828" y="445" textAnchor="middle" fontFamily="Fredoka" fontSize="14" fontWeight="700" fill="#1B4740">
            {progress.stickers.length}/{STICKER_COLLECTION.length}
          </text>
          <text x="828" y="534" textAnchor="middle" fontFamily="Fredoka" fontSize="15" fontWeight="700" fill="#27302A">
            Bok
          </text>
        </g>

        {/* BUMO WAVING RIGHT OUTSIDE */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Bumo"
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
            scale={0.88}
            className={bumoHop ? 'anim-hop-fast' : animate ? 'anim-waddle' : ''}
          >
            <g className={animate ? 'anim-tail-wag' : ''}>
              <path d="M22 46 Q52 44 58 22 Q48 20 34 36 Z" fill="#4D8A7E" stroke="#2D524A" strokeWidth="2.5" />
            </g>
            <ellipse cx="28" cy="4" rx="10" ry="7" transform="rotate(-48 28 4)" fill="#5E9C8E" stroke="#2D524A" strokeWidth="2.2" />
            <ellipse cx="0" cy="30" rx="28" ry="30" fill="#5E9C8E" stroke="#2D524A" strokeWidth="2.5" />
            <ellipse cx="0" cy="36" rx="16" ry="18" fill="#E6E1CF" />
            <ellipse cx="-12" cy="58" rx="9" ry="6" fill="#4D8A7E" stroke="#2D524A" strokeWidth="2" />
            <ellipse cx="12" cy="58" rx="9" ry="6" fill="#4D8A7E" stroke="#2D524A" strokeWidth="2" />
            <path d="M-21 6 Q0 18 21 6 Q19 18 0 21 Q-19 18 -21 6 Z" fill="#DEAA47" stroke="#8F671F" strokeWidth="2" />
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
                <rect x="-86" y="-24" width="172" height="40" rx="18" fill="#FFFCF6" stroke="#2C6E63" strokeWidth="3" />
                <text x="0" y="3" textAnchor="middle" fontFamily="Fredoka" fontSize="19" fontWeight="700" fill="#2C6E63">
                  {bumoSpeech}
                </text>
              </g>
            </g>
          )}
        </g>
      </svg>

      {/* Tiny unobtrusive floating corner icons only (no text chrome!) */}
      <div className="fixed top-3 right-3 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Avsluta helskärm' : 'Helskärm'}
          className="w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer shadow-sm"
          style={{
            backgroundColor: 'rgba(255, 252, 246, 0.85)',
            borderColor: 'var(--line)',
            color: 'var(--ink)',
          }}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setShowSettings((s) => !s)}
          aria-label="Ljud & vila"
          className="w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer shadow-sm"
          style={{
            backgroundColor: 'rgba(255, 252, 246, 0.85)',
            borderColor: 'var(--line)',
            color: 'var(--ink)',
          }}
        >
          {showSettings ? <X className="w-4 h-4" /> : <SlidersHorizontal className="w-4 h-4" />}
        </button>
      </div>

      {showSettings && (
        <div
          className="fixed inset-x-3 bottom-3 z-40 max-w-3xl mx-auto shadow-lg rounded-3xl"
        >
          <SensoryBar settings={settings} onChange={onChangeSettings} />
        </div>
      )}
    </div>
  );
}
