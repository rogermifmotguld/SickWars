import React from 'react';
import { FilmId } from '../types';

export interface StageBurst {
  id: number;
  x: number;
  y: number;
  color: string;
}

export interface StageSpeechPop {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

export type HotspotAction =
  | 'drum'
  | 'maraca'
  | 'xylophone'
  | 'clap'
  | 'stomp'
  | 'spin'
  | 'note'
  | 'bubble'
  | 'hop'
  | 'splash'
  | 'chime'
  | 'whoosh'
  | 'puff'
  | 'freeze';

export interface StageHotspot {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
  sound: HotspotAction;
  noteIndex?: number;
  color?: string;
}

interface FilmStageArtProps {
  filmId: FilmId;
  sceneIndex: number; // 1..4
  reduceMotion: boolean;
  isPlaying?: boolean;
  isThumbnail?: boolean;
  singMode?: boolean;
  danceFreezeOverride?: boolean | null; // null = scene default, true = frozen, false = dancing
  bursts?: StageBurst[];
  speechPop?: StageSpeechPop | null;
  onHotspotClick?: (spot: StageHotspot) => void;
}

export function getFilmHotspots(filmId: FilmId, sceneIndex: number): StageHotspot[] {
  switch (filmId) {
    case 'band':
      return [
        { id: 'b-bumo', x: 185, y: 215, r: 52, label: 'Dunk! Dunk!', sound: 'drum', color: '#C97B2E' },
        { id: 'b-drum', x: 268, y: 266, r: 44, label: 'Trum-dunk!', sound: 'drum', color: '#C97B2E' },
        { id: 'b-greta', x: 400, y: 242, r: 46, label: 'Tji-ka!', sound: 'maraca', color: '#4D7C52' },
        { id: 'b-xylo', x: 495, y: 274, r: 46, label: 'Pling!', sound: 'xylophone', noteIndex: 4, color: '#4A7F99' },
        { id: 'b-note', x: 325, y: 120, r: 38, label: 'La la la!', sound: 'note', noteIndex: 5, color: '#DEAA47' },
      ];
    case 'clap':
      return [
        { id: 'c-bumo', x: 230, y: 218, r: 58, label: 'Klapp klapp!', sound: 'clap', color: '#2C6E63' },
        { id: 'c-feet', x: 230, y: 282, r: 40, label: 'Stamp stamp!', sound: 'stomp', color: '#C98A2C' },
        { id: 'c-ivar', x: 430, y: 236, r: 52, label: 'Snurra runt!', sound: 'spin', color: '#A95D4E' },
        { id: 'c-sky', x: 330, y: 112, r: 42, label: 'Tjo-ho!', sound: 'note', noteIndex: 6, color: '#4D7C52' },
      ];
    case 'rainbowsong':
      return [
        { id: 'r-red', x: 210, y: 118, r: 38, label: 'Röd ton!', sound: 'xylophone', noteIndex: 0, color: '#D5736C' },
        { id: 'r-yel', x: 295, y: 92, r: 38, label: 'Gul ton!', sound: 'xylophone', noteIndex: 2, color: '#E6B95C' },
        { id: 'r-grn', x: 385, y: 102, r: 38, label: 'Grön ton!', sound: 'xylophone', noteIndex: 4, color: '#6C9966' },
        { id: 'r-blu', x: 462, y: 140, r: 38, label: 'Blå ton!', sound: 'xylophone', noteIndex: 5, color: '#4A7F99' },
        { id: 'r-bumo', x: 245, y: 235, r: 52, label: 'Hej regnbåge!', sound: 'hop', color: '#2C6E63' },
        { id: 'r-owl', x: 415, y: 232, r: 48, label: 'La la ho!', sound: 'chime', color: '#4A7F99' },
      ];
    case 'freeze':
      return [
        { id: 'f-bumo', x: 215, y: 222, r: 54, label: sceneIndex % 2 === 0 ? 'Frys! Haha!' : 'Dansa loss!', sound: 'freeze', color: '#2C6E63' },
        { id: 'f-greta', x: 385, y: 240, r: 46, label: 'Tokig min!', sound: 'maraca', color: '#4D7C52' },
        { id: 'f-owl', x: 495, y: 224, r: 46, label: 'Ho-dans!', sound: 'drum', color: '#A95D4E' },
        { id: 'f-sign', x: 320, y: 102, r: 44, label: 'Pausa / Dansa!', sound: 'clap', color: '#C98A2C' },
      ];
    case 'sock':
      return [
        { id: 's-bumo', x: sceneIndex === 3 ? 195 : 275, y: 222, r: 56, label: 'Hej Bumo!', sound: 'hop', color: '#2C6E63' },
        { id: 's-prop', x: 425, y: 242, r: 54, label: sceneIndex === 3 ? 'Strumpmössa!' : 'Gul strumpa!', sound: 'bubble', color: '#C98A2C' },
      ];
    case 'pancake':
      return [
        { id: 'p-ivar', x: 185, y: 238, r: 52, label: 'Hej Ivar!', sound: 'hop', color: '#B57B2E' },
        { id: 'p-pan', x: sceneIndex === 2 ? 370 : 390, y: sceneIndex === 2 ? 156 : 246, r: 58, label: 'Tjoff! Pannkaka!', sound: 'whoosh', color: '#E0A53C' },
        ...(sceneIndex >= 2
          ? [{ id: 'p-owl', x: 445, y: 222, r: 50, label: 'Pannkakskung!', sound: 'chime' as HotspotAction, color: '#A95D4E' }]
          : []),
      ];
    case 'owl':
      return [
        { id: 'o-owl', x: sceneIndex === 1 ? 265 : 210, y: 224, r: 56, label: sceneIndex >= 3 ? 'ho... ho...' : 'HO HO!', sound: sceneIndex >= 3 ? 'puff' : 'whoosh', color: '#4A7F99' },
        { id: 'o-friend', x: 425, y: 232, r: 54, label: 'Mjuk röst!', sound: 'chime', color: '#2C6E63' },
      ];
    case 'frog':
      return [
        { id: 'fr-greta', x: 290, y: 246, r: 56, label: 'Kvack fniss!', sound: 'hop', color: '#3E7A69' },
        { id: 'fr-b1', x: 415, y: 175, r: 44, label: 'Plopp 1!', sound: 'bubble', color: '#4A7F99' },
        { id: 'fr-b2', x: 485, y: 155, r: 42, label: 'Plopp 2!', sound: 'bubble', color: '#4A7F99' },
        { id: 'fr-b3', x: 155, y: 175, r: 42, label: 'Plopp 3!', sound: 'bubble', color: '#4A7F99' },
      ];
    case 'fox':
      return [
        { id: 'fx-fox', x: 270, y: 230, r: 56, label: 'Räv! Russin!', sound: 'hop', color: '#A95D4E' },
        { id: 'fx-r', x: 472, y: 118, r: 54, label: 'Bokstaven R!', sound: 'xylophone', noteIndex: 3, color: '#A95D4E' },
      ];
    case 'weather':
      return [
        { id: 'w-bumo', x: 320, y: 226, r: 56, label: sceneIndex === 3 ? 'Plask plask!' : 'Hej vädret!', sound: sceneIndex === 3 ? 'splash' : 'hop', color: '#4A7F99' },
        { id: 'w-sky', x: sceneIndex === 1 ? 156 : 320, y: 92, r: 56, label: sceneIndex === 4 ? 'Regnbåge!' : sceneIndex === 2 ? 'Mjukt regn!' : 'Solen ler!', sound: sceneIndex === 4 ? 'chime' : 'puff', color: '#E6B95C' },
      ];
    case 'dance':
      return [
        { id: 'd-kalle', x: sceneIndex >= 3 ? 225 : 320, y: 238, r: 56, label: 'Skaka loss!', sound: 'spin', color: '#4D7C52' },
        { id: 'd-note', x: 445, y: 146, r: 46, label: 'Tå-dans!', sound: 'xylophone', noteIndex: 4, color: '#C98A2C' },
        ...(sceneIndex >= 3
          ? [{ id: 'd-bumo', x: 425, y: 224, r: 52, label: 'Snigeldans!', sound: 'chime' as HotspotAction, color: '#2C6E63' }]
          : []),
      ];
    case 'moon':
      return [
        { id: 'm-moon', x: 320, y: 110, r: 56, label: 'God natt månen!', sound: 'chime', color: '#F2E2B3' },
        { id: 'm-cloud', x: 320, y: 162, r: 52, label: 'Fffuuu! Mjukt moln', sound: 'puff', color: '#9BB1BD' },
        { id: 'm-bumo', x: 470, y: 228, r: 50, label: 'God natt kompis!', sound: 'chime', color: '#5E9C8E' },
      ];
    default:
      return [];
  }
}

function AnimGroup({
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

function BumoChar({
  x,
  y,
  scale = 1,
  hat = false,
  boots = false,
  wave = false,
  motionClass = '',
  animate = true,
}: {
  x: number;
  y: number;
  scale?: number;
  hat?: boolean;
  boots?: boolean;
  wave?: boolean;
  motionClass?: string;
  animate?: boolean;
}) {
  return (
    <AnimGroup x={x} y={y} scale={scale} className={animate ? motionClass : ''}>
      <g className={animate ? 'anim-tail-wag' : ''}>
        <path
          d="M20 56 Q50 58 55 38 Q48 34 34 48 Z"
          fill="#4D8A7E"
          stroke="#2D524A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </g>
      <ellipse
        cx="-26"
        cy={wave ? 20 : 34}
        rx="10"
        ry="7"
        transform={wave ? 'rotate(-38 -26 20)' : 'rotate(20 -26 34)'}
        fill="#5E9C8E"
        stroke="#2D524A"
        strokeWidth="2.2"
      />
      <ellipse
        cx="26"
        cy={wave ? 14 : 34}
        rx="10"
        ry="7"
        transform={wave ? 'rotate(-48 26 14)' : 'rotate(-20 26 34)'}
        fill="#5E9C8E"
        stroke="#2D524A"
        strokeWidth="2.2"
      />
      <ellipse cx="0" cy="40" rx="28" ry="30" fill="#5E9C8E" stroke="#2D524A" strokeWidth="2.5" />
      <ellipse cx="0" cy="46" rx="16" ry="18" fill="#E6E1CF" />
      {boots ? (
        <>
          <rect x="-22" y="61" width="16" height="14" rx="6" fill="#E0A53C" stroke="#8C631C" strokeWidth="2" />
          <rect x="6" y="61" width="16" height="14" rx="6" fill="#E0A53C" stroke="#8C631C" strokeWidth="2" />
          <rect x="-23" y="62" width="18" height="4" rx="2" fill="#F0C775" />
          <rect x="5" y="62" width="18" height="4" rx="2" fill="#F0C775" />
        </>
      ) : (
        <>
          <ellipse cx="-12" cy="68" rx="9" ry="6" fill="#4D8A7E" stroke="#2D524A" strokeWidth="2" />
          <ellipse cx="12" cy="68" rx="9" ry="6" fill="#4D8A7E" stroke="#2D524A" strokeWidth="2" />
        </>
      )}
      <path d="M-21 16 Q0 28 21 16 Q19 28 0 31 Q-19 28 -21 16 Z" fill="#DEAA47" stroke="#8F671F" strokeWidth="2" />
      <g className={animate ? 'anim-flutter' : ''}>
        <path d="M10 24 L20 46 L9 48 L2 28 Z" fill="#DEAA47" stroke="#8F671F" strokeWidth="2" strokeLinejoin="round" />
      </g>
      <circle cx="0" cy="-2" r="24" fill="#6AA89A" stroke="#2D524A" strokeWidth="2.5" />
      <circle cx="-18" cy="-18" r="7" fill="#6AA89A" stroke="#2D524A" strokeWidth="2" />
      <circle cx="18" cy="-18" r="7" fill="#6AA89A" stroke="#2D524A" strokeWidth="2" />
      {hat && (
        <g>
          <ellipse cx="0" cy="-22" rx="32" ry="7.5" fill="#E6B95C" stroke="#8F671F" strokeWidth="2" />
          <path d="M-15 -22 Q0 -44 15 -22 Z" fill="#E6B95C" stroke="#8F671F" strokeWidth="2" />
          <path d="M-13 -24 Q0 -21 13 -24" stroke="#C26D5D" strokeWidth="4" fill="none" />
        </g>
      )}
      <g className={animate ? 'anim-blink' : ''}>
        <circle cx="-8" cy="-4" r="3.2" fill="#23332F" />
        <circle cx="8" cy="-4" r="3.2" fill="#23332F" />
        <circle cx="-7" cy="-5" r="1" fill="#FFFCF6" />
        <circle cx="9" cy="-5" r="1" fill="#FFFCF6" />
      </g>
      <circle cx="-15" cy="3" r="4.5" fill="#DF9C8D" fillOpacity="0.65" />
      <circle cx="15" cy="3" r="4.5" fill="#DF9C8D" fillOpacity="0.65" />
      <path d="M-7 6 Q0 13 7 6" stroke="#23332F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </AnimGroup>
  );
}

function FrogChar({
  x,
  y,
  scale = 1,
  sockHat = false,
  maraca = false,
  motionClass = '',
  animate = true,
}: {
  x: number;
  y: number;
  scale?: number;
  sockHat?: boolean;
  maraca?: boolean;
  motionClass?: string;
  animate?: boolean;
}) {
  return (
    <AnimGroup x={x} y={y} scale={scale} className={animate ? motionClass : ''}>
      <ellipse cx="-24" cy="34" rx="11" ry="6" fill="#5D8C57" stroke="#365232" strokeWidth="2" />
      <ellipse cx="24" cy="34" rx="11" ry="6" fill="#5D8C57" stroke="#365232" strokeWidth="2" />
      <ellipse cx="0" cy="22" rx="28" ry="20" fill="#77A371" stroke="#365232" strokeWidth="2.5" />
      <ellipse cx="0" cy="28" rx="17" ry="12" fill="#DCE6C8" />
      <circle cx="-13" cy="-2" r="9" fill="#77A371" stroke="#365232" strokeWidth="2.5" />
      <circle cx="13" cy="-2" r="9" fill="#77A371" stroke="#365232" strokeWidth="2.5" />
      <g className={animate ? 'anim-blink' : ''}>
        <circle cx="-13" cy="-2" r="3.5" fill="#233022" />
        <circle cx="13" cy="-2" r="3.5" fill="#233022" />
        <circle cx="-12" cy="-3.5" r="1.2" fill="#FFFCF6" />
        <circle cx="14" cy="-3.5" r="1.2" fill="#FFFCF6" />
      </g>
      <circle cx="-18" cy="18" r="4" fill="#DF9C8D" fillOpacity="0.55" />
      <circle cx="18" cy="18" r="4" fill="#DF9C8D" fillOpacity="0.55" />
      <path d="M-12 18 Q0 27 12 18" stroke="#233022" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {sockHat && (
        <g transform="translate(-14,-30) rotate(-18)">
          <rect x="0" y="0" width="20" height="28" rx="7" fill="#E6B95C" stroke="#8F671F" strokeWidth="2" />
          <line x1="0" y1="8" x2="20" y2="8" stroke="#C26D5D" strokeWidth="4" />
          <line x1="0" y1="16" x2="20" y2="16" stroke="#C26D5D" strokeWidth="4" />
        </g>
      )}
      {maraca && (
        <AnimGroup x={34} y={6} className={animate ? 'anim-flutter' : ''} style={{ animationDuration: '0.8s' }}>
          <line x1="0" y1="0" x2="0" y2="20" stroke="#7A5A3E" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="0" cy="-8" rx="9" ry="12" fill="#D9735D" stroke="#7A3628" strokeWidth="2" />
          <line x1="-9" y1="-8" x2="9" y2="-8" stroke="#F0C775" strokeWidth="3.5" />
        </AnimGroup>
      )}
    </AnimGroup>
  );
}

function OwlChar({
  x,
  y,
  scale = 1,
  pancakeHat = false,
  whisper = false,
  flapWings = false,
  motionClass = '',
  animate = true,
}: {
  x: number;
  y: number;
  scale?: number;
  pancakeHat?: boolean;
  whisper?: boolean;
  flapWings?: boolean;
  motionClass?: string;
  animate?: boolean;
}) {
  return (
    <AnimGroup x={x} y={y} scale={scale} className={animate ? motionClass : ''}>
      <g className={animate && flapWings ? 'anim-flutter' : ''}>
        <path d="M-23 12 Q-39 24 -24 42" fill="#D1BE9D" stroke="#6E5A3D" strokeWidth="2.2" />
      </g>
      <g className={animate && flapWings ? 'anim-flutter' : ''} style={{ animationDelay: '0.25s' }}>
        <path d="M23 12 Q39 24 24 42" fill="#D1BE9D" stroke="#6E5A3D" strokeWidth="2.2" />
      </g>
      <ellipse cx="0" cy="24" rx="24" ry="29" fill="#E7D8BE" stroke="#6E5A3D" strokeWidth="2.5" />
      <path d="M-8 32 Q-4 36 0 32 Q4 36 8 32" stroke="#C5B08C" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M-10 40 Q-5 44 0 40 Q5 44 10 40" stroke="#C5B08C" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M-18 -2 Q0 -24 18 -2 Z" fill="#A95D4E" stroke="#5B3027" strokeWidth="2" />
      <circle cx="0" cy="-16" r="5" fill="#E7D8BE" stroke="#5B3027" strokeWidth="2" />
      {pancakeHat && (
        <g transform="translate(0, -24)">
          <ellipse cx="0" cy="0" rx="29" ry="8.5" fill="#E0A53C" stroke="#8C631C" strokeWidth="2" />
          <ellipse cx="0" cy="-4" rx="22" ry="5" fill="#F0C775" />
          <circle cx="4" cy="-6" r="4.5" fill="#B84B45" />
          <circle cx="-6" cy="-5" r="3" fill="#B84B45" />
        </g>
      )}
      <circle cx="-9" cy="12" r="7" fill="#FFFCF6" stroke="#6E5A3D" strokeWidth="2" />
      <circle cx="9" cy="12" r="7" fill="#FFFCF6" stroke="#6E5A3D" strokeWidth="2" />
      <g className={animate ? 'anim-blink' : ''}>
        <circle cx="-9" cy="12" r={whisper ? 2.2 : 3.2} fill="#2F261A" />
        <circle cx="9" cy="12" r={whisper ? 2.2 : 3.2} fill="#2F261A" />
      </g>
      <path d="M0 17 L-5 24 L5 24 Z" fill="#C98A2C" />
    </AnimGroup>
  );
}

function HedgehogChar({
  x,
  y,
  scale = 1,
  earsCovered = false,
  scarf = false,
  motionClass = '',
  animate = true,
}: {
  x: number;
  y: number;
  scale?: number;
  earsCovered?: boolean;
  scarf?: boolean;
  motionClass?: string;
  animate?: boolean;
}) {
  return (
    <AnimGroup x={x} y={y} scale={scale} className={animate ? motionClass : ''}>
      <ellipse cx="-14" cy="44" rx="7" ry="5" fill="#D5B895" stroke="#4D3624" strokeWidth="2" />
      <ellipse cx="14" cy="44" rx="7" ry="5" fill="#D5B895" stroke="#4D3624" strokeWidth="2" />
      <ellipse cx="0" cy="22" rx="31" ry="25" fill="#8C684C" stroke="#4D3624" strokeWidth="2.5" />
      <path d="M-24 8 L-28 2 M-12 0 L-14 -7 M2 -2 L2 -9 M16 2 L20 -5 M25 11 L32 8" stroke="#4D3624" strokeWidth="2.2" strokeLinecap="round" />
      {scarf && (
        <g className={animate ? 'anim-flutter' : ''}>
          <path d="M-20 34 Q-42 28 -48 44 Q-32 46 -18 40 Z" fill="#D9735D" stroke="#7A3628" strokeWidth="2" />
        </g>
      )}
      <ellipse cx="2" cy="28" rx="22" ry="18" fill="#E7CFAF" stroke="#4D3624" strokeWidth="2" />
      {earsCovered && (
        <>
          <circle cx="-20" cy="17" r="7.5" fill="#D5B895" stroke="#4D3624" strokeWidth="2" />
          <circle cx="22" cy="17" r="7.5" fill="#D5B895" stroke="#4D3624" strokeWidth="2" />
        </>
      )}
      <g className={animate ? 'anim-blink' : ''}>
        <circle cx="-6" cy="25" r="2.8" fill="#2E2117" />
        <circle cx="10" cy="25" r="2.8" fill="#2E2117" />
      </g>
      <circle cx="2" cy="31" r="3.5" fill="#4D3624" />
      <path d="M-4 36 Q2 40 8 36" stroke="#4D3624" strokeWidth="2" fill="none" strokeLinecap="round" />
    </AnimGroup>
  );
}

function FoxChar({
  x,
  y,
  scale = 1,
  raisinNose = false,
  motionClass = '',
  animate = true,
}: {
  x: number;
  y: number;
  scale?: number;
  raisinNose?: boolean;
  motionClass?: string;
  animate?: boolean;
}) {
  return (
    <AnimGroup x={x} y={y} scale={scale} className={animate ? motionClass : ''}>
      <g className={animate ? 'anim-tail-wag' : ''}>
        <path d="M18 36 Q56 20 46 54 Q28 58 16 46 Z" fill="#C46B43" stroke="#6E351B" strokeWidth="2.5" />
        <path d="M41 32 Q50 44 43 53 Q35 46 35 37 Z" fill="#F8EFE2" />
      </g>
      <ellipse cx="0" cy="34" rx="22" ry="24" fill="#C46B43" stroke="#6E351B" strokeWidth="2.5" />
      <ellipse cx="0" cy="40" rx="12" ry="15" fill="#F8EFE2" />
      <ellipse cx="-10" cy="57" rx="7" ry="4.5" fill="#6E351B" />
      <ellipse cx="10" cy="57" rx="7" ry="4.5" fill="#6E351B" />
      <path d="M-18 -8 L-24 -33 L-4 -18 Z" fill="#C46B43" stroke="#6E351B" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 -8 L24 -33 L4 -18 Z" fill="#C46B43" stroke="#6E351B" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-15 -14 L-19 -26 L-8 -18 Z" fill="#F2D8C7" />
      <path d="M15 -14 L19 -26 L8 -18 Z" fill="#F2D8C7" />
      <ellipse cx="0" cy="0" rx="24" ry="20" fill="#C46B43" stroke="#6E351B" strokeWidth="2.5" />
      <path d="M-22 4 Q0 24 22 4 Q10 10 0 8 Q-10 10 -22 4 Z" fill="#F8EFE2" />
      <g className={animate ? 'anim-blink' : ''}>
        <circle cx="-8" cy="-3" r="2.8" fill="#2E2018" />
        <circle cx="8" cy="-3" r="2.8" fill="#2E2018" />
      </g>
      <circle cx="0" cy="7" r="4" fill="#2E2018" />
      {raisinNose && (
        <g className={animate ? 'anim-bob-spin' : ''} style={{ animationDuration: '1.8s' }}>
          <circle cx="0" cy="0" r="6" fill="#9E3B35" stroke="#5A1C18" strokeWidth="1.8" />
          <circle cx="-2" cy="-2" r="1.5" fill="#E99A94" />
        </g>
      )}
    </AnimGroup>
  );
}

function MusicNote({ x, y, color, delay = '0s', animate }: { x: number; y: number; color: string; delay?: string; animate: boolean }) {
  return (
    <AnimGroup x={x} y={y} className={animate ? 'anim-float-note' : ''} style={{ animationDelay: delay }}>
      <circle cx="0" cy="0" r="6.5" fill={color} />
      <path d="M5 0 L5 -22 L17 -18 L17 -12 L7 -15" fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </AnimGroup>
  );
}

function CloudShape({ x, y, scale = 1, color = '#FFFCF6', opacity = 0.88, className = '', animate }: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
  opacity?: number;
  className?: string;
  animate: boolean;
}) {
  return (
    <AnimGroup x={x} y={y} scale={scale} className={animate ? className : ''}>
      <g opacity={opacity}>
        <ellipse cx="0" cy="0" rx="44" ry="18" fill={color} />
        <ellipse cx="26" cy="-10" rx="30" ry="18" fill={color} />
        <ellipse cx="-24" cy="-6" rx="26" ry="15" fill={color} />
      </g>
    </AnimGroup>
  );
}

function PineTree({ x, y, scale = 1, color = '#5D8065' }: { x: number; y: number; scale?: number; color?: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x="-7" y="42" width="14" height="32" fill="#785A42" />
      <polygon points="0,-46 -38,14 38,14" fill={color} />
      <polygon points="0,-16 -46,44 46,44" fill={color} opacity="0.92" />
    </g>
  );
}

function BuntingRow({ y, animate, colors }: { y: number; animate: boolean; colors: string[] }) {
  return (
    <g>
      <path d={`M0 ${y} Q320 ${y + 38} 640 ${y}`} stroke="#8E7A60" strokeWidth="2.5" fill="none" />
      {[60, 125, 190, 255, 320, 385, 450, 515, 580].map((fx, i) => {
        const sag = Math.sin((fx / 640) * Math.PI) * 19;
        return (
          <AnimGroup
            key={fx}
            x={fx}
            y={y + sag}
            className={animate ? 'anim-flutter' : ''}
            style={{ animationDelay: `${(i % 4) * 0.25}s` }}
          >
            <polygon points="-14,0 14,0 0,24" fill={colors[i % colors.length]} opacity="0.92" />
          </AnimGroup>
        );
      })}
    </g>
  );
}

export function FilmStageArt({
  filmId,
  sceneIndex,
  reduceMotion,
  isPlaying = true,
  isThumbnail = false,
  singMode = false,
  danceFreezeOverride = null,
  bursts = [],
  speechPop = null,
  onHotspotClick,
}: FilmStageArtProps) {
  const isFreezeScene =
    filmId === 'freeze' &&
    (danceFreezeOverride !== null ? danceFreezeOverride : sceneIndex === 2 || sceneIndex === 4);

  const animate = !reduceMotion && !isThumbnail;
  const pausedClass = (!isPlaying || isFreezeScene) && !isThumbnail ? 'film-paused' : '';

  const bgColors: Record<FilmId, [string, string, string]> = {
    sock: ['#E2F1EC', '#F8F0DF', '#B8D4A8'],
    pancake: ['#FCE9C9', '#F7DFB8', '#D3B687'],
    owl: ['#D6E5EC', '#ECE9DC', '#9DB797'],
    frog: ['#D4EAF3', '#B4D6E6', '#6F9CB0'],
    fox: ['#F7DFD0', '#F7EAD7', '#B9CE9D'],
    weather: ['#D3E5F2', '#F2EEDB', '#A9C79B'],
    dance: ['#EFE9D6', '#DFEAD0', '#A8C49A'],
    moon: ['#1D2D40', '#38516B', '#2F4843'],
    band: ['#FCEFD6', '#F4DFB8', '#BDD1AC'],
    clap: ['#E3F2E8', '#F4F1E0', '#B2CEA3'],
    rainbowsong: ['#DDF0F8', '#FAF2DF', '#B8D3AA'],
    freeze: ['#F4E6E0', '#EFEFE0', '#B8CFA8'],
  };

  const [skyTop, skyBottom, ground] = bgColors[filmId];
  const gradId = `sky-${filmId}-${sceneIndex}-${isThumbnail ? 't' : 'p'}`;
  const hotspots = !isThumbnail ? getFilmHotspots(filmId, sceneIndex) : [];

  return (
    <svg
      viewBox="0 0 640 360"
      className={`w-full h-full block ${pausedClass}`}
      role="img"
      aria-label={`Interaktiv animerad scen ${sceneIndex} för filmen`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
      </defs>

      <rect width="640" height="360" fill={`url(#${gradId})`} />

      {/* =================================================
          UNIQUE WORLD BACKDROPS PER FILM
         ================================================= */}

      {filmId === 'sock' && (
        <>
          <CloudShape x={140} y={64} scale={0.9} className="anim-cloud-drift" animate={animate} />
          <CloudShape x={500} y={76} scale={1.05} className="anim-cloud-drift-slow" animate={animate} />
          <g transform="translate(82, 168)">
            <rect x="0" y="28" width="96" height="72" rx="4" fill="#C96B59" stroke="#7A3A2E" strokeWidth="2.5" />
            <polygon points="-10,30 48,-12 106,30" fill="#5D675F" stroke="#363D38" strokeWidth="2.5" />
            <rect x="18" y="48" width="22" height="22" rx="3" fill="#FFF7E6" stroke="#7A3A2E" strokeWidth="2" />
            <rect x="56" y="54" width="24" height="46" rx="4" fill="#E6B95C" stroke="#7A3A2E" strokeWidth="2" />
          </g>
          <path d="M180 142 Q380 176 590 128" stroke="#786A58" strokeWidth="2.5" fill="none" />
          <rect x="585" y="122" width="12" height="145" fill="#7D6248" />
          {[
            { cx: 270, cy: 155, col: '#D9735D', delay: '0s' },
            { cx: 365, cy: 162, col: '#5E9C8E', delay: '0.4s' },
            { cx: 465, cy: 152, col: '#E6B95C', delay: '0.8s' },
          ].map((s) => (
            <AnimGroup key={s.cx} x={s.cx} y={s.cy} className={animate ? 'anim-flutter' : ''} style={{ animationDelay: s.delay }}>
              <rect x="-8" y="0" width="16" height="26" rx="6" fill={s.col} stroke="#4D3D2C" strokeWidth="1.8" />
              <line x1="-8" y1="10" x2="8" y2="10" stroke="#FFFCF6" strokeWidth="3" />
            </AnimGroup>
          ))}
          <path d="M0 264 Q180 232 380 258 T640 248 L640 360 L0 360 Z" fill={ground} />
        </>
      )}

      {filmId === 'pancake' && (
        <>
          <AnimGroup x={555} y={72} className={animate ? 'anim-sun-spin' : ''}>
            <circle cx="0" cy="0" r="32" fill="#F0C775" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line key={deg} x1="0" y1="-44" x2="0" y2="-56" stroke="#E0A53C" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${deg})`} />
            ))}
          </AnimGroup>
          <BuntingRow y={28} animate={animate} colors={['#D9735D', '#E6B95C', '#5E9C8E', '#F7EAD7']} />
          <path d="M0 252 Q320 226 640 256 L640 360 L0 360 Z" fill={ground} />
          <path d="M120 296 L520 296 L565 348 L75 348 Z" fill="#FFF7EB" stroke="#B84B45" strokeWidth="2.5" />
          <path d="M210 296 L185 348 M320 296 L320 348 M430 296 L455 348" stroke="#D98B80" strokeWidth="14" opacity="0.45" />
          <path d="M100 322 L540 322" stroke="#D98B80" strokeWidth="12" opacity="0.45" />
        </>
      )}

      {filmId === 'owl' && (
        <>
          <CloudShape x={165} y={62} scale={0.85} className="anim-cloud-drift-slow" animate={animate} />
          <CloudShape x={485} y={54} scale={0.75} className="anim-cloud-drift" animate={animate} />
          <PineTree x={68} y={208} scale={1.15} color="#799B81" />
          <PineTree x={138} y={222} scale={0.85} color="#63876D" />
          <PineTree x={522} y={210} scale={1.2} color="#799B81" />
          <PineTree x={588} y={224} scale={0.95} color="#63876D" />
          <path d="M0 258 Q200 232 420 256 T640 248 L640 360 L0 360 Z" fill={ground} />
          <ellipse cx="210" cy="274" rx="54" ry="14" fill="#B89B74" stroke="#6E5536" strokeWidth="2.5" />
          <rect x="164" y="274" width="92" height="34" fill="#8C6C48" />
        </>
      )}

      {filmId === 'frog' && (
        <>
          <CloudShape x={135} y={64} scale={0.9} className="anim-cloud-drift" animate={animate} />
          <CloudShape x={500} y={56} scale={0.85} className="anim-cloud-drift-slow" animate={animate} />
          <path d="M0 238 Q320 206 640 238 L640 264 L0 264 Z" fill="#9DC095" />
          <rect x="0" y="238" width="640" height="122" fill="#6F9CB0" />
          <path d="M0 244 Q160 234 320 244 T640 244 L640 360 L0 360 Z" fill="#7CA8BC" />
          <AnimGroup x={290} y={286} className={animate ? 'anim-ripple' : ''}>
            <ellipse cx="0" cy="0" rx="88" ry="18" fill="none" stroke="#DCECF2" strokeWidth="2.5" />
          </AnimGroup>
          {[56, 86, 560, 590].map((rx, i) => (
            <AnimGroup key={rx} x={rx} y={260} className={animate ? 'anim-flutter' : ''} style={{ animationDelay: `${i * 0.35}s` }}>
              <path d="M0 0 Q6 -45 2 -86" stroke="#4F784B" strokeWidth="4" fill="none" strokeLinecap="round" />
              <ellipse cx="3" cy="-78" rx="6" ry="18" fill="#6E4E37" />
            </AnimGroup>
          ))}
          <AnimGroup x={320} y={136} className={animate ? 'anim-dragonfly' : ''}>
            <ellipse cx="-8" cy="-4" rx="11" ry="4" fill="#DCECF2" opacity="0.85" />
            <line x1="-18" y1="0" x2="10" y2="0" stroke="#2D524A" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="11" cy="0" r="3.5" fill="#3E7A69" />
          </AnimGroup>
        </>
      )}

      {filmId === 'fox' && (
        <>
          <CloudShape x={160} y={62} scale={0.8} className="anim-cloud-drift" animate={animate} />
          <g transform="translate(88, 178)">
            <rect x="-9" y="28" width="18" height="68" fill="#785A42" />
            <circle cx="0" cy="4" r="46" fill="#D57A54" />
            <circle cx="24" cy="18" r="28" fill="#E6A14E" />
          </g>
          <g transform="translate(558, 166)">
            <rect x="-10" y="34" width="20" height="72" fill="#785A42" />
            <circle cx="0" cy="2" r="48" fill="#C96548" />
            <circle cx="-26" cy="20" r="30" fill="#DEA850" />
          </g>
          {[140, 250, 390, 495].map((lx, i) => (
            <AnimGroup key={lx} x={lx} y={30} className={animate ? 'anim-leaf-fall' : ''} style={{ animationDelay: `${i * 1.1}s` }}>
              <ellipse cx="0" cy="0" rx="10" ry="5.5" fill={i % 2 === 0 ? '#D57354' : '#E6B24C'} />
            </AnimGroup>
          ))}
          <path d="M0 264 Q320 228 640 264 L640 360 L0 360 Z" fill={ground} />
        </>
      )}

      {filmId === 'weather' && (
        <>
          <polygon points="40,260 190,126 340,260" fill="#B7CBD4" opacity="0.72" />
          <polygon points="280,260 445,112 610,260" fill="#A5BCC7" opacity="0.78" />
          <CloudShape x={115} y={76} scale={0.9} className="anim-cloud-drift" animate={animate} />
          <CloudShape x={525} y={66} scale={0.85} className="anim-cloud-drift-slow" animate={animate} />
          <path d="M0 256 Q320 232 640 256 L640 360 L0 360 Z" fill={ground} />
        </>
      )}

      {(filmId === 'dance' || filmId === 'clap' || filmId === 'band' || filmId === 'freeze') && (
        <>
          <BuntingRow
            y={30}
            animate={animate}
            colors={
              filmId === 'band'
                ? ['#C97B2E', '#5E9C8E', '#D5736C', '#E6B95C']
                : ['#DEAA47', '#5E9C8E', '#D5736C', '#7CA8BC']
            }
          />
          <path d="M0 256 Q320 226 640 256 L640 360 L0 360 Z" fill={ground} />
          {/* Wooden concert/dance stage rug */}
          <ellipse cx="320" cy="292" rx="220" ry="30" fill="#E6D7BA" stroke="#C2AB84" strokeWidth="3" />
          {[68, 572].map((fx, i) => (
            <AnimGroup key={fx} x={fx} y={292} className={animate ? 'anim-flutter' : ''} style={{ animationDelay: `${i * 0.35}s` }}>
              <line x1="0" y1="0" x2="0" y2="-30" stroke="#4D7C52" strokeWidth="4" strokeLinecap="round" />
              <circle cx="0" cy="-32" r="10" fill={i % 2 === 0 ? '#E6B95C' : '#DF9C8D'} />
              <circle cx="0" cy="-32" r="4" fill="#FFFCF6" />
            </AnimGroup>
          ))}
        </>
      )}

      {filmId === 'rainbowsong' && (
        <>
          <CloudShape x={112} y={232} scale={1.1} className="anim-cloud-drift" animate={animate} />
          <CloudShape x={528} y={228} scale={1.1} className="anim-cloud-drift-slow" animate={animate} />
          {/* Big Interactive Singing Rainbow */}
          <g fill="none" strokeWidth="18" strokeLinecap="round" opacity="0.88">
            <path d="M98 258 A222 192 0 0 1 542 258" stroke="#D5736C" className={animate ? 'anim-rainbow-draw' : ''} />
            <path d="M122 258 A198 168 0 0 1 518 258" stroke="#E6B95C" className={animate ? 'anim-rainbow-draw' : ''} style={{ animationDelay: '0.15s' }} />
            <path d="M146 258 A174 144 0 0 1 494 258" stroke="#6C9966" className={animate ? 'anim-rainbow-draw' : ''} style={{ animationDelay: '0.3s' }} />
            <path d="M170 258 A150 120 0 0 1 470 258" stroke="#5A8FA8" className={animate ? 'anim-rainbow-draw' : ''} style={{ animationDelay: '0.45s' }} />
          </g>
          <path d="M0 258 Q320 228 640 258 L640 360 L0 360 Z" fill={ground} />
        </>
      )}

      {filmId === 'moon' && (
        <>
          {[
            [86, 62, 4], [156, 42, 3], [218, 92, 2.8], [435, 48, 3.5],
            [510, 82, 4], [572, 126, 3], [385, 96, 2.5], [118, 134, 2.6],
          ].map(([sx, sy, r], i) => (
            <AnimGroup key={sx} x={sx} y={sy} className={animate ? 'anim-twinkle' : ''} style={{ animationDelay: `${i * 0.45}s` }}>
              <circle cx="0" cy="0" r={r} fill="#F7EAB8" />
            </AnimGroup>
          ))}
          <PineTree x={68} y={214} scale={1.1} color="#243C38" />
          <PineTree x={574} y={208} scale={1.2} color="#243C38" />
          <path d="M0 264 Q320 228 640 264 L640 360 L0 360 Z" fill={ground} />
          {[[140, 224], [260, 240], [495, 218]].map(([fx, fy], i) => (
            <AnimGroup key={fx} x={fx} y={fy} className={animate ? 'anim-firefly' : ''} style={{ animationDelay: `${i * 1.3}s` }}>
              <circle cx="0" cy="0" r="7" fill="#F6E5A2" opacity="0.28" />
              <circle cx="0" cy="0" r="3" fill="#FFF3B8" />
            </AnimGroup>
          ))}
        </>
      )}

      {/* =================================================
          SCENE CHOREOGRAPHY
         ================================================= */}

      {filmId === 'band' && (
        <>
          <BumoChar x={182} y={202} scale={1.06} wave={true} motionClass={singMode ? 'anim-dance-beat' : 'anim-hop'} animate={animate} />
          {/* Wooden forest drum */}
          <AnimGroup x={268} y={266} className={animate ? (singMode ? 'anim-dance-beat' : 'anim-hop') : ''}>
            <rect x="-32" y="-14" width="64" height="36" rx="10" fill="#B86B43" stroke="#6E381D" strokeWidth="2.5" />
            <ellipse cx="0" cy="-14" rx="32" ry="10" fill="#F5E6C8" stroke="#6E381D" strokeWidth="2.5" />
            <path d="M-24 -6 L-12 18 L0 -6 L12 18 L24 -6" stroke="#E6B95C" strokeWidth="3" fill="none" />
          </AnimGroup>
          {/* Greta shaking maraca */}
          <FrogChar x={392} y={232} scale={1.08} maraca={true} motionClass={sceneIndex === 2 || singMode ? 'anim-hop-fast' : 'anim-waddle'} animate={animate} />
          {/* Colorful wooden xylophone + Ivar */}
          <HedgehogChar x={538} y={216} scale={0.96} motionClass={sceneIndex === 3 || singMode ? 'anim-dance-beat' : 'anim-hop'} animate={animate} />
          <AnimGroup x={492} y={278} className={animate ? (sceneIndex === 3 ? 'anim-bob-spin' : '') : ''}>
            <rect x="-38" y="-12" width="76" height="24" rx="6" fill="#7D5E42" stroke="#4D3624" strokeWidth="2" />
            {[-26, -10, 6, 22].map((bx, i) => (
              <rect
                key={bx}
                x={bx}
                y={-22 + i * 2}
                width="12"
                height={34 - i * 4}
                rx="3"
                fill={['#D5736C', '#E6B95C', '#6C9966', '#5A8FA8'][i]}
              />
            ))}
          </AnimGroup>
          <MusicNote x={240} y={138} color="#C97B2E" animate={animate} />
          <MusicNote x={345} y={120} color="#2C6E63" delay="0.6s" animate={animate} />
          <MusicNote x={450} y={136} color="#4A7F99" delay="1.2s" animate={animate} />
          {sceneIndex === 4 && (
            <AnimGroup x={320} y={96} className={animate ? 'anim-hop-fast' : ''}>
              <text x="0" y="0" textAnchor="middle" fontFamily="Fredoka" fontSize="34" fontWeight="700" fill="#A95D4E">
                La la la!
              </text>
            </AnimGroup>
          )}
        </>
      )}

      {filmId === 'clap' && (
        <>
          <BumoChar
            x={230}
            y={202}
            scale={1.12}
            wave={sceneIndex === 1 || sceneIndex === 4}
            motionClass={
              sceneIndex === 1
                ? 'anim-hop-fast'
                : sceneIndex === 2
                ? 'anim-stomp'
                : sceneIndex === 3
                ? 'anim-spin-dance'
                : 'anim-snail-sway'
            }
            animate={animate}
          />
          <HedgehogChar
            x={430}
            y={222}
            scale={1.14}
            scarf={sceneIndex === 3}
            motionClass={
              sceneIndex === 2
                ? 'anim-stomp'
                : sceneIndex === 3
                ? 'anim-spin-dance'
                : 'anim-hop-fast'
            }
            animate={animate}
          />
          <AnimGroup x={330} y={118} className={animate ? 'anim-hop-fast' : ''}>
            <text x="0" y="0" textAnchor="middle" fontFamily="Fredoka" fontSize="38" fontWeight="700" fill="#2C6E63">
              {sceneIndex === 1 ? 'KLAPP! KLAPP!' : sceneIndex === 2 ? 'STAMP! STAMP!' : sceneIndex === 3 ? 'SNURRA RUNT!' : 'STRÄCK UPP!'}
            </text>
          </AnimGroup>
          <MusicNote x={140} y={155} color="#2C6E63" animate={animate} />
          <MusicNote x={510} y={158} color="#C98A2C" delay="0.7s" animate={animate} />
        </>
      )}

      {filmId === 'rainbowsong' && (
        <>
          <BumoChar x={245} y={208} scale={1.08} wave={true} motionClass={singMode ? 'anim-dance-beat' : 'anim-hop'} animate={animate} />
          <OwlChar x={415} y={208} scale={1.08} flapWings={true} motionClass={singMode ? 'anim-dance-beat' : 'anim-waddle'} animate={animate} />
          <MusicNote x={200} y={138} color="#D5736C" animate={animate} />
          <MusicNote x={315} y={112} color="#E6B95C" delay="0.5s" animate={animate} />
          <MusicNote x={430} y={128} color="#5A8FA8" delay="1.0s" animate={animate} />
        </>
      )}

      {filmId === 'freeze' && (
        <>
          <BumoChar
            x={215}
            y={202}
            scale={1.08}
            wave={true}
            motionClass={isFreezeScene ? '' : 'anim-spin-dance'}
            animate={animate && !isFreezeScene}
          />
          <FrogChar
            x={385}
            y={226}
            scale={1.08}
            sockHat={sceneIndex >= 2}
            maraca={!isFreezeScene}
            motionClass={isFreezeScene ? '' : 'anim-hop-fast'}
            animate={animate && !isFreezeScene}
          />
          <OwlChar
            x={495}
            y={210}
            scale={1.04}
            whisper={sceneIndex === 4}
            flapWings={!isFreezeScene}
            motionClass={isFreezeScene ? '' : 'anim-waddle'}
            animate={animate && !isFreezeScene}
          />
          <AnimGroup x={320} y={108} className={animate && !isFreezeScene ? 'anim-hop-fast' : ''}>
            <rect x="-112" y="-34" width="224" height="50" rx="22" fill="#FFFCF6" fillOpacity="0.9" stroke={isFreezeScene ? '#A95D4E' : '#2C6E63'} strokeWidth="3" />
            <text x="0" y="2" textAnchor="middle" fontFamily="Fredoka" fontSize="30" fontWeight="700" fill={isFreezeScene ? '#A95D4E' : '#2C6E63'}>
              {isFreezeScene ? 'STANNA!' : 'DANSA LOSS!'}
            </text>
          </AnimGroup>
        </>
      )}

      {filmId === 'sock' && (
        <>
          <BumoChar x={sceneIndex === 3 ? 195 : sceneIndex === 4 ? 245 : 275} y={202} scale={1.08} wave={sceneIndex === 4} motionClass={singMode ? 'anim-dance-beat' : sceneIndex === 1 ? 'anim-waddle' : 'anim-hop'} animate={animate} />
          {sceneIndex === 1 && (
            <AnimGroup x={425} y={228} className={animate ? 'anim-bob-spin' : ''}>
              <rect x="-17" y="-26" width="34" height="52" rx="12" fill="#E6B95C" stroke="#8F671F" strokeWidth="2.5" />
              <line x1="-17" y1="-10" x2="17" y2="-10" stroke="#C26D5D" strokeWidth="5" />
              <line x1="-17" y1="6" x2="17" y2="6" stroke="#C26D5D" strokeWidth="5" />
            </AnimGroup>
          )}
          {sceneIndex === 2 && (
            <AnimGroup x={430} y={258} className={animate ? 'anim-hop' : ''}>
              <ellipse cx="0" cy="14" rx="54" ry="15" fill="#FFFCF6" stroke="#C2B8A6" strokeWidth="2.5" />
              <ellipse cx="0" cy="5" rx="35" ry="12" fill="#E0A53C" stroke="#8F671F" strokeWidth="2" />
              <circle cx="-12" cy="3" r="3.5" fill="#B84B45" />
              <circle cx="10" cy="6" r="3.5" fill="#B84B45" />
            </AnimGroup>
          )}
          {sceneIndex === 3 && <FrogChar x={425} y={228} scale={1.14} sockHat={true} motionClass="anim-hop-across" animate={animate} />}
          {sceneIndex === 4 && (
            <>
              <FrogChar x={465} y={232} scale={0.98} motionClass="anim-hop-fast" animate={animate} />
              <AnimGroup x={365} y={266} className={animate ? 'anim-bob-spin' : ''}>
                <rect x="-26" y="-18" width="24" height="38" rx="9" fill="#E6B95C" stroke="#8F671F" strokeWidth="2" />
                <rect x="4" y="-18" width="24" height="38" rx="9" fill="#E6B95C" stroke="#8F671F" strokeWidth="2" />
              </AnimGroup>
            </>
          )}
        </>
      )}

      {filmId === 'pancake' && (
        <>
          <HedgehogChar x={185} y={224} scale={1.14} motionClass={singMode ? 'anim-dance-beat' : sceneIndex === 2 ? 'anim-hop-fast' : 'anim-waddle'} animate={animate} />
          {sceneIndex === 1 && (
            <AnimGroup x={390} y={248} className={animate ? 'anim-hop' : ''}>
              <ellipse cx="0" cy="14" rx="58" ry="18" fill="#5D5952" stroke="#302D28" strokeWidth="2.5" />
              <ellipse cx="-20" cy="8" rx="14" ry="6" fill="#E8BF6E" />
              <ellipse cx="2" cy="4" rx="14" ry="6" fill="#E8BF6E" />
              <ellipse cx="22" cy="10" rx="14" ry="6" fill="#E8BF6E" />
            </AnimGroup>
          )}
          {sceneIndex === 2 && (
            <>
              <g transform="translate(275, 258)">
                <line x1="-68" y1="0" x2="-22" y2="0" stroke="#302D28" strokeWidth="7" strokeLinecap="round" />
                <ellipse cx="0" cy="0" rx="34" ry="10" fill="#5D5952" stroke="#302D28" strokeWidth="2.5" />
              </g>
              <AnimGroup x={370} y={156} className={animate ? 'anim-flip-arc' : ''}>
                <ellipse cx="0" cy="0" rx="52" ry="16" fill="#E0A53C" stroke="#8F671F" strokeWidth="2.5" />
                <ellipse cx="0" cy="-4" rx="40" ry="9" fill="#F0C775" />
              </AnimGroup>
              <OwlChar x={470} y={214} scale={1.0} flapWings={true} motionClass="anim-hop" animate={animate} />
            </>
          )}
          {sceneIndex === 3 && <OwlChar x={425} y={208} scale={1.18} pancakeHat={true} flapWings={true} motionClass="anim-waddle" animate={animate} />}
          {sceneIndex === 4 && (
            <>
              <OwlChar x={472} y={216} scale={1.02} motionClass="anim-hop" animate={animate} />
              <AnimGroup x={335} y={266} className={animate ? 'anim-hop' : ''}>
                <ellipse cx="0" cy="14" rx="48" ry="12" fill="#FFFCF6" stroke="#C2B8A6" strokeWidth="2" />
                <ellipse cx="0" cy="6" rx="34" ry="9" fill="#E0A53C" stroke="#8F671F" strokeWidth="2" />
                <ellipse cx="0" cy="-2" rx="32" ry="9" fill="#E6B95C" stroke="#8F671F" strokeWidth="2" />
                <ellipse cx="0" cy="-10" rx="30" ry="9" fill="#E0A53C" stroke="#8F671F" strokeWidth="2" />
              </AnimGroup>
            </>
          )}
        </>
      )}

      {filmId === 'owl' && (
        <>
          <OwlChar x={sceneIndex === 1 ? 265 : 210} y={202} scale={1.14} whisper={sceneIndex >= 3} flapWings={sceneIndex === 1} motionClass={singMode ? 'anim-dance-beat' : sceneIndex === 1 ? 'anim-hop-fast' : 'anim-snail-sway'} animate={animate} />
          {sceneIndex === 1 && (
            <>
              <AnimGroup x={355} y={152} className={animate ? 'anim-wave-ring' : ''}>
                <circle cx="0" cy="0" r="46" fill="none" stroke="#4A7F99" strokeWidth="4" />
              </AnimGroup>
              <AnimGroup x={428} y={134} className={animate ? 'anim-hop-fast' : ''}>
                <text x="0" y="0" textAnchor="middle" fontFamily="Fredoka" fontSize="44" fontWeight="700" fill="#4A7F99">HO HO!</text>
              </AnimGroup>
              <AnimGroup x={445} y={195} className={animate ? 'anim-bird-flutter' : ''}>
                <path d="M-12 0 Q-4 -10 0 0 Q4 -10 12 0" stroke="#4D5C54" strokeWidth="3" fill="none" strokeLinecap="round" />
              </AnimGroup>
            </>
          )}
          {sceneIndex === 2 && <HedgehogChar x={425} y={224} scale={1.15} earsCovered={true} motionClass="anim-stomp" animate={animate} />}
          {sceneIndex === 3 && (
            <>
              <BumoChar x={435} y={204} scale={1.06} motionClass="anim-snail-sway" animate={animate} />
              <AnimGroup x={320} y={134} className={animate ? 'anim-float-note' : ''}>
                <text x="0" y="0" textAnchor="middle" fontFamily="Fredoka" fontSize="26" fontWeight="600" fill="#2C6E63">ho... ho...</text>
              </AnimGroup>
            </>
          )}
          {sceneIndex === 4 && (
            <>
              <HedgehogChar x={365} y={230} scale={0.96} motionClass="anim-hop" animate={animate} />
              <BumoChar x={480} y={210} scale={0.94} wave={true} motionClass="anim-hop" animate={animate} />
            </>
          )}
        </>
      )}

      {filmId === 'frog' && (
        <>
          <AnimGroup x={290} y={282} className={animate ? (sceneIndex === 3 ? 'anim-waddle' : 'anim-snail-sway') : ''}>
            <ellipse cx="0" cy="0" rx="96" ry="22" fill="#5D8C57" stroke="#365232" strokeWidth="2.5" />
          </AnimGroup>
          <FrogChar x={290} y={226} scale={1.2} motionClass={singMode ? 'anim-dance-beat' : sceneIndex === 3 ? 'anim-hop-fast' : 'anim-hop'} animate={animate} />
          {sceneIndex === 1 && (
            <AnimGroup x={445} y={196} className={animate ? 'anim-hop-fast' : ''}>
              <circle cx="0" cy="14" r="15" fill="#466B9C" />
              <circle cx="26" cy="24" r="13" fill="#466B9C" />
              <circle cx="14" cy="-2" r="12" fill="#557FB5" />
            </AnimGroup>
          )}
          {sceneIndex >= 2 && (
            <AnimGroup x={415} y={180} className={animate ? 'anim-bubble-rise' : ''}>
              <circle cx="0" cy="0" r="24" fill="#FFFCF6" fillOpacity="0.65" stroke="#4D8CA8" strokeWidth="2.5" />
              <text x="0" y="6" textAnchor="middle" fontFamily="Fredoka" fontSize="18" fontWeight="700" fill="#2C6E63">1</text>
            </AnimGroup>
          )}
          {sceneIndex >= 3 && (
            <>
              <AnimGroup x={485} y={165} className={animate ? 'anim-bubble-rise' : ''} style={{ animationDelay: '1.1s' }}>
                <circle cx="0" cy="0" r="28" fill="#FFFCF6" fillOpacity="0.65" stroke="#4D8CA8" strokeWidth="2.5" />
                <text x="0" y="7" textAnchor="middle" fontFamily="Fredoka" fontSize="20" fontWeight="700" fill="#2C6E63">2</text>
              </AnimGroup>
              <AnimGroup x={155} y={175} className={animate ? 'anim-bubble-rise' : ''} style={{ animationDelay: '2.1s' }}>
                <circle cx="0" cy="0" r="26" fill="#FFFCF6" fillOpacity="0.65" stroke="#4D8CA8" strokeWidth="2.5" />
                <text x="0" y="7" textAnchor="middle" fontFamily="Fredoka" fontSize="20" fontWeight="700" fill="#2C6E63">3</text>
              </AnimGroup>
            </>
          )}
        </>
      )}

      {filmId === 'fox' && (
        <>
          <FoxChar x={sceneIndex === 3 ? 265 : 275} y={214} scale={1.12} raisinNose={sceneIndex === 2} motionClass={singMode ? 'anim-dance-beat' : sceneIndex === 3 ? 'anim-stumble-bounce' : 'anim-hop-fast'} animate={animate} />
          <AnimGroup x={472} y={118} className={animate ? 'anim-bob-spin' : ''}>
            <rect x="-44" y="-44" width="88" height="88" rx="22" fill="#F0DFD9" stroke="#A95D4E" strokeWidth="3.5" />
            <text x="0" y="19" textAnchor="middle" fontFamily="Fredoka" fontSize="56" fontWeight="700" fill="#A95D4E">R</text>
          </AnimGroup>
          {sceneIndex === 3 && <path d="M120 282 Q210 242 315 282 Q388 298 465 276" stroke="#7A5A3E" strokeWidth="16" fill="none" strokeLinecap="round" />}
        </>
      )}

      {filmId === 'weather' && (
        <>
          {sceneIndex === 4 && (
            <g fill="none" strokeWidth="12" opacity="0.82">
              <path d="M110 264 A210 185 0 0 1 530 264" stroke="#D5736C" className={animate ? 'anim-rainbow-draw' : ''} />
              <path d="M126 264 A194 169 0 0 1 514 264" stroke="#E6B95C" className={animate ? 'anim-rainbow-draw' : ''} style={{ animationDelay: '0.18s' }} />
              <path d="M142 264 A178 153 0 0 1 498 264" stroke="#6C9966" className={animate ? 'anim-rainbow-draw' : ''} style={{ animationDelay: '0.36s' }} />
              <path d="M158 264 A162 137 0 0 1 482 264" stroke="#6398B4" className={animate ? 'anim-rainbow-draw' : ''} style={{ animationDelay: '0.54s' }} />
            </g>
          )}
          {sceneIndex === 1 && (
            <AnimGroup x={156} y={96} className={animate ? 'anim-sun-spin' : ''}>
              <circle cx="0" cy="0" r="36" fill="#E6B95C" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line key={deg} x1="0" y1="-48" x2="0" y2="-62" stroke="#E0A53C" strokeWidth="5" strokeLinecap="round" transform={`rotate(${deg})`} />
              ))}
            </AnimGroup>
          )}
          {sceneIndex === 2 && (
            <>
              <AnimGroup x={320} y={76} className={animate ? 'anim-cloud-drift' : ''}>
                <ellipse cx="0" cy="0" rx="64" ry="26" fill="#8EA7B5" />
                <ellipse cx="-30" cy="-12" rx="34" ry="22" fill="#9BB1BD" />
              </AnimGroup>
              {[255, 285, 315, 345, 375].map((rx, i) => (
                <AnimGroup key={rx} x={rx} y={104} className={animate ? 'anim-rain-fall' : ''} style={{ animationDelay: `${(i % 3) * 0.38}s` }}>
                  <line x1="0" y1="0" x2="-6" y2="24" stroke="#4D8CA8" strokeWidth="4.5" strokeLinecap="round" />
                </AnimGroup>
              ))}
            </>
          )}
          {sceneIndex === 3 && (
            <>
              <ellipse cx="320" cy="292" rx="124" ry="20" fill="#7FB0C7" stroke="#4A7F99" strokeWidth="2.5" />
              <AnimGroup x={320} y={292} className={animate ? 'anim-ripple' : ''}>
                <ellipse cx="0" cy="0" rx="112" ry="18" fill="none" stroke="#EBF6FA" strokeWidth="3" />
              </AnimGroup>
            </>
          )}
          <BumoChar x={320} y={204} scale={1.1} hat={sceneIndex === 1} boots={sceneIndex >= 3} wave={sceneIndex === 4} motionClass={singMode ? 'anim-dance-beat' : sceneIndex === 3 ? 'anim-stomp' : 'anim-waddle'} animate={animate} />
        </>
      )}

      {filmId === 'dance' && (
        <>
          <HedgehogChar x={sceneIndex >= 3 ? 225 : 320} y={220} scale={1.16} scarf={sceneIndex === 2} motionClass={singMode ? 'anim-dance-beat' : sceneIndex === 1 ? 'anim-hop-fast' : sceneIndex === 2 ? 'anim-spin-dance' : 'anim-snail-sway'} animate={animate} />
          {sceneIndex >= 3 && <BumoChar x={425} y={202} scale={1.06} wave={sceneIndex === 4} motionClass={singMode ? 'anim-dance-beat' : 'anim-snail-sway'} animate={animate} />}
          <MusicNote x={180} y={176} color="#4D7C52" animate={animate} />
          <MusicNote x={460} y={182} color="#C98A2C" delay="0.8s" animate={animate} />
        </>
      )}

      {filmId === 'moon' && (
        <>
          <AnimGroup x={320} y={108} className={animate ? 'anim-snail-sway' : ''}>
            <circle cx="0" cy="0" r="46" fill="#F2E2B3" />
            <circle cx="18" cy="-10" r="38" fill={skyTop} />
            <path d="M-22 6 Q-16 11 -10 6" stroke="#6E5A3D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </AnimGroup>
          {sceneIndex === 2 && (
            <>
              <OwlChar x={190} y={208} scale={1.06} flapWings={true} motionClass="anim-hop" animate={animate} />
              <AnimGroup x={295} y={145} className={animate ? 'anim-feather-drift' : ''}>
                <path d="M-22 6 Q0 -14 26 -2 Q6 14 -22 6 Z" fill="#FFF7E6" stroke="#B8A98E" strokeWidth="2" />
              </AnimGroup>
            </>
          )}
          {sceneIndex >= 3 && (
            <AnimGroup x={320} y={160} className={animate ? (sceneIndex === 3 ? 'anim-blow-puff' : 'anim-snail-sway') : ''}>
              <ellipse cx="0" cy="0" rx="76" ry="24" fill="#DCE6EB" stroke="#9BB1BD" strokeWidth="2.5" />
            </AnimGroup>
          )}
          {sceneIndex >= 3 && <BumoChar x={470} y={208} scale={0.96} motionClass="anim-snail-sway" animate={animate} />}
        </>
      )}

      {/* Extra floating musical notes when Song Mode is active */}
      {singMode && animate && (
        <>
          <MusicNote x={108} y={190} color="#D5736C" delay="0s" animate={true} />
          <MusicNote x={528} y={185} color="#2C6E63" delay="0.65s" animate={true} />
          <MusicNote x={315} y={200} color="#C98A2C" delay="1.3s" animate={true} />
        </>
      )}

      {/* Soft clickable hotspot targets directly inside the film */}
      {onHotspotClick &&
        hotspots.map((spot) => (
          <g
            key={spot.id}
            transform={`translate(${spot.x}, ${spot.y})`}
            role="button"
            tabIndex={0}
            aria-label={spot.label}
            className="cursor-pointer focus:outline-none"
            onClick={(e) => {
              e.stopPropagation();
              onHotspotClick(spot);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onHotspotClick(spot);
              }
            }}
          >
            {/* Subtle dashed ring showing interactive spots */}
            <circle
              cx="0"
              cy="0"
              r={spot.r}
              fill="#FFFCF6"
              fillOpacity="0.001"
              stroke={spot.color || '#FFFCF6'}
              strokeWidth="2.5"
              strokeDasharray="7 7"
              strokeOpacity="0.55"
              className={animate ? 'anim-hotspot-pulse' : ''}
            />
          </g>
        ))}

      {/* Pop bursts */}
      {bursts.map((b) => (
        <g key={b.id} transform={`translate(${b.x}, ${b.y})`} pointerEvents="none">
          <circle cx="0" cy="0" r="24" fill="none" stroke={b.color} strokeWidth="4" className="anim-pop-burst" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const bx = `${Math.round(Math.cos(rad) * 48)}px`;
            const by = `${Math.round(Math.sin(rad) * 48)}px`;
            return (
              <circle
                key={deg}
                cx="0"
                cy="0"
                r="6"
                fill={b.color}
                className="anim-spark-fly"
                style={{ '--bx': bx, '--by': by } as React.CSSProperties}
              />
            );
          })}
        </g>
      ))}

      {/* Floating Swedish speech/reaction bubble */}
      {speechPop && (
        <g key={speechPop.id} transform={`translate(${Math.min(540, Math.max(100, speechPop.x))}, ${Math.max(58, speechPop.y - 52)})`} pointerEvents="none">
          <g className="anim-speech-pop">
            <rect
              x="-88"
              y="-24"
              width="176"
              height="40"
              rx="18"
              fill="#FFFCF6"
              stroke={speechPop.color}
              strokeWidth="3"
            />
            <text
              x="0"
              y="2"
              textAnchor="middle"
              fontFamily="Fredoka"
              fontSize="19"
              fontWeight="700"
              fill={speechPop.color}
            >
              {speechPop.text}
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}
