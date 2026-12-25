import React from 'react';
import { Home, Film, Hash, BookOpen, Heart, Wind, Star } from 'lucide-react';
import { RoomId } from '../types';

interface RoomDoorsProps {
  currentRoom: RoomId;
  stickerCount: number;
  onWalkThroughDoor: (target: RoomId) => void;
}

interface DoorDef {
  id: RoomId;
  label: string;
  doorColor: string;
  frameColor: string;
  icon: React.ReactNode;
}

const DOORS: DoorDef[] = [
  { id: 'home', label: 'Huset', doorColor: '#C96B59', frameColor: '#7A3A2E', icon: <Home className="w-4 h-4" /> },
  { id: 'films', label: 'Filmer', doorColor: '#C98A2C', frameColor: '#7D5417', icon: <Film className="w-4 h-4" /> },
  { id: 'counting', label: 'Räkna', doorColor: '#4D7C52', frameColor: '#2F4D32', icon: <Hash className="w-4 h-4" /> },
  { id: 'letters', label: 'A–Ö', doorColor: '#A95D4E', frameColor: '#693429', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'feelings', label: 'Känslor', doorColor: '#C98A2C', frameColor: '#7D5417', icon: <Heart className="w-4 h-4" /> },
  { id: 'calm', label: 'Andas', doorColor: '#4A7F99', frameColor: '#2B4E61', icon: <Wind className="w-4 h-4" /> },
  { id: 'book', label: 'Bok', doorColor: '#2C6E63', frameColor: '#1B4740', icon: <Star className="w-4 h-4" /> },
];

export function RoomDoors({ currentRoom, stickerCount, onWalkThroughDoor }: RoomDoorsProps) {
  const otherDoors = DOORS.filter((d) => d.id !== currentRoom);

  return (
    <nav
      aria-label="Dörrar till andra rum"
      className="w-full flex items-end justify-center gap-2.5 sm:gap-3.5 px-3 pt-2 pb-1 overflow-x-auto"
    >
      {otherDoors.map((door) => (
        <button
          key={door.id}
          type="button"
          onClick={() => onWalkThroughDoor(door.id)}
          aria-label={door.id === 'book' ? `Gå genom dörren till Min bok (${stickerCount})` : `Gå genom dörren till ${door.label}`}
          className="room-door-card shrink-0 flex flex-col items-center gap-1 cursor-pointer focus:outline-none group"
        >
          {/* Arched Wooden Door Frame */}
          <div
            className="w-12 h-14 sm:w-14 sm:h-16 rounded-t-full p-1 flex items-end justify-center shadow-sm"
            style={{ backgroundColor: door.frameColor }}
          >
            {/* Swinging Door Leaf */}
            <div
              className="room-door-leaf w-full h-full rounded-t-full relative flex items-center justify-center text-[#fffcf6]"
              style={{ backgroundColor: door.doorColor }}
            >
              {door.icon}
              {/* Little brass doorknob */}
              <span
                className="w-1.5 h-1.5 rounded-full absolute right-1.5 top-[58%]"
                style={{ backgroundColor: '#F5E1A4' }}
              />
            </div>
          </div>
          <span
            className="text-[11px] font-bold leading-none px-1.5 py-0.5 rounded-full"
            style={{ backgroundColor: 'rgba(255, 252, 246, 0.88)', color: 'var(--ink)' }}
          >
            {door.id === 'book' ? `${door.label} ${stickerCount}` : door.label}
          </span>
        </button>
      ))}
    </nav>
  );
}
