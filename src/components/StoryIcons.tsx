import React from 'react';
import { CountingItemType, EmotionId, StickerItem } from '../types';

export function CountingGlyph({ type, size = 48 }: { type: CountingItemType; size?: number }) {
  if (type === 'lingon') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M32 18C32 12 37 8 44 10C43 16 38 19 32 18Z" fill="#5D8458" />
        <path d="M31 18C28 12 22 10 18 13C20 18 26 20 31 18Z" fill="#6F966A" />
        <circle cx="32" cy="36" r="19" fill="#B84B45" />
        <circle cx="26" cy="29" r="5" fill="#D5736C" fillOpacity="0.65" />
        <path d="M29 48C31 50 33 50 35 48" stroke="#7E2B27" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'ekollon') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M32 8V16" stroke="#6E4E34" strokeWidth="4" strokeLinecap="round" />
        <path d="M16 30C16 44 23 54 32 54C41 54 48 44 48 30H16Z" fill="#A97445" />
        <path d="M23 36C23 43 26 48 29 50" stroke="#C9986B" strokeWidth="3" strokeLinecap="round" />
        <path d="M13 28C13 19 21 15 32 15C43 15 51 19 51 28C51 31 47 32 32 32C17 32 13 31 13 28Z" fill="#6E4E34" />
        <path d="M20 23H44" stroke="#533923" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 5" />
      </svg>
    );
  }
  if (type === 'sten') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <ellipse cx="32" cy="36" rx="22" ry="15" fill="#98A1A3" />
        <ellipse cx="28" cy="32" rx="14" ry="8" fill="#B6BEC0" fillOpacity="0.7" />
        <circle cx="40" cy="40" r="2" fill="#788082" />
        <circle cx="24" cy="39" r="1.5" fill="#788082" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 54V20" stroke="#4D7C52" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M32 10C18 18 14 34 22 44C26 49 32 50 32 50C32 50 38 49 42 44C50 34 46 18 32 10Z" fill="#6C9966" />
      <path d="M32 24L40 31M32 34L24 40" stroke="#4D7C52" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function EmotionFace({ emotion, size = 76 }: { emotion: EmotionId; size?: number }) {
  const palette: Record<EmotionId, { bg: string; cheek: string; line: string }> = {
    glad: { bg: '#F3DFB4', cheek: '#E59F8E', line: '#383226' },
    lugn: { bg: '#CFE2DC', cheek: '#B3CCC3', line: '#263834' },
    ledsen: { bg: '#CFE0EA', cheek: '#A6C0CF', line: '#273640' },
    arg: { bg: '#EBCBC3', cheek: '#D5988A', line: '#402925' },
    trott: { bg: '#E1DDD5', cheek: '#C6C0B5', line: '#363532' },
    pirrig: { bg: '#D4E4D0', cheek: '#E2AC9B', line: '#2A3828' },
  };

  const c = palette[emotion];

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      {/* Gentle rounded ears */}
      <circle cx="20" cy="21" r="9" fill={c.bg} stroke={c.line} strokeWidth="2.5" />
      <circle cx="60" cy="21" r="9" fill={c.bg} stroke={c.line} strokeWidth="2.5" />
      {/* Head */}
      <circle cx="40" cy="42" r="28" fill={c.bg} stroke={c.line} strokeWidth="2.5" />
      {/* Cheeks */}
      <ellipse cx="24" cy="48" rx="5.5" ry="3.5" fill={c.cheek} fillOpacity="0.7" />
      <ellipse cx="56" cy="48" rx="5.5" ry="3.5" fill={c.cheek} fillOpacity="0.7" />

      {emotion === 'glad' && (
        <>
          <circle cx="30" cy="39" r="3.4" fill={c.line} />
          <circle cx="50" cy="39" r="3.4" fill={c.line} />
          <path d="M29 51C33 58 47 58 51 51" stroke={c.line} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}

      {emotion === 'lugn' && (
        <>
          <path d="M25 40C28 43 32 43 35 40" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
          <path d="M45 40C48 43 52 43 55 40" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
          <path d="M32 52C36 55 44 55 48 52" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {emotion === 'ledsen' && (
        <>
          <path d="M26 32L33 29" stroke={c.line} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M54 32L47 29" stroke={c.line} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="30" cy="40" r="3.2" fill={c.line} />
          <circle cx="50" cy="40" r="3.2" fill={c.line} />
          <path d="M31 56C35 50 45 50 49 56" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
          <path d="M51 45C51 45 54 49 54 51C54 52.8 52.6 54 51 54C49.4 54 48 52.8 48 51C48 49 51 45 51 45Z" fill="#6398B4" />
        </>
      )}

      {emotion === 'arg' && (
        <>
          <path d="M24 31L34 35" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
          <path d="M56 31L46 35" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="41" r="3.2" fill={c.line} />
          <circle cx="50" cy="41" r="3.2" fill={c.line} />
          <path d="M31 55C36 51 44 51 49 55" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {emotion === 'trott' && (
        <>
          <path d="M25 40H34" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
          <path d="M46 40H55" stroke={c.line} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="40" cy="53" rx="4.5" ry="5" fill="none" stroke={c.line} strokeWidth="2.8" />
        </>
      )}

      {emotion === 'pirrig' && (
        <>
          <path d="M26 32C28 29 32 29 34 32" stroke={c.line} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M46 32C48 29 52 29 54 32" stroke={c.line} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="30" cy="40" r="3.8" fill={c.line} />
          <circle cx="50" cy="40" r="3.8" fill={c.line} />
          <circle cx="29" cy="39" r="1.2" fill="#FFFFFF" />
          <circle cx="49" cy="39" r="1.2" fill="#FFFFFF" />
          <path d="M31 52C34 55 37 51 40 53C43 55 46 51 49 52" stroke={c.line} strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function StickerGlyph({ kind, size = 48 }: { kind: StickerItem['kind']; size?: number }) {
  if (kind === 'lingon') return <CountingGlyph type="lingon" size={size} />;
  if (kind === 'acorn') return <CountingGlyph type="ekollon" size={size} />;
  if (kind === 'pebble') return <CountingGlyph type="sten" size={size} />;
  if (kind === 'leaf') return <CountingGlyph type="lov" size={size} />;

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {kind === 'star' && (
        <path
          d="M32 10L38.4 23.6L53.4 25.5L42.4 35.8L45.2 50.6L32 43.4L18.8 50.6L21.6 35.8L10.6 25.5L25.6 23.6L32 10Z"
          fill="#D99A38"
          stroke="#9B6B1E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {kind === 'heart' && (
        <path
          d="M32 51C32 51 12 39 12 24C12 17 17.5 12 24 12C27.8 12 30.8 14 32 16.5C33.2 14 36.2 12 40 12C46.5 12 52 17 52 24C52 39 32 51 32 51Z"
          fill="#C26D5D"
        />
      )}
      {kind === 'flower' && (
        <>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <ellipse
              key={angle}
              cx="32"
              cy="17"
              rx="6"
              ry="10"
              fill="#FFFCF6"
              stroke="#C9C0AF"
              strokeWidth="1.5"
              transform={`rotate(${angle} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="8" fill="#E0A53C" />
        </>
      )}
      {kind === 'sun' && (
        <>
          <circle cx="32" cy="32" r="14" fill="#E3AA43" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <path
              key={angle}
              d="M32 8V13"
              stroke="#C98A2C"
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${angle} 32 32)`}
            />
          ))}
        </>
      )}
      {kind === 'drop' && (
        <path
          d="M32 10C32 10 15 30 15 41C15 50.4 22.6 56 32 56C41.4 56 49 50.4 49 41C49 30 32 10 32 10Z"
          fill="#6398B4"
        />
      )}
      {kind === 'cloud' && (
        <path
          d="M19 44H47C52 44 55 40.5 55 36C55 31.8 51.8 28.5 47.7 28C46.5 21.6 41 17 34.4 17C28.8 17 24 20.3 21.9 25.1C16.2 25.6 12 30.2 12 35.6C12 40.4 15.1 44 19 44Z"
          fill="#DCE6EB"
          stroke="#9BB1BD"
          strokeWidth="2"
        />
      )}
      {kind === 'moon' && (
        <path
          d="M42 13C32.5 14.5 25 22.7 25 32.7C25 43.7 34 52.5 45 52.5C47.3 52.5 49.5 52 51.5 51.2C47.9 54.8 43 57 37.5 57C26.2 57 17 47.8 17 36.5C17 25.2 26.2 16 37.5 16C39 16 40.5 16.2 42 13Z"
          fill="#809BB0"
        />
      )}
      {kind === 'feather' && (
        <>
          <path
            d="M48 14C34 15 22 25 18 40C28 40 42 32 48 14Z"
            fill="#9DB8AC"
            stroke="#4F6F64"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M14 52L42 20" stroke="#4F6F64" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {kind === 'film' && (
        <>
          <rect x="10" y="16" width="44" height="32" rx="6" fill="#2C6E63" stroke="#1F4D45" strokeWidth="2" />
          <polygon points="27,24 27,40 41,32" fill="#FFFDF8" />
        </>
      )}
    </svg>
  );
}
