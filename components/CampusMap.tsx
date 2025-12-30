
import React from 'react';
import { FloorData, MapNode, NodeType } from '../types';

interface CampusMapProps {
  floor: FloorData;
  userLocation: MapNode | null;
  destination: MapNode | null;
  path: MapNode[];
  onRoomSelect: (node: MapNode) => void;
}

const CampusMap: React.FC<CampusMapProps> = ({ 
  floor, 
  userLocation, 
  destination, 
  path,
  onRoomSelect 
}) => {
  const floorPath = path.filter(n => n.floor === floor.level);
  
  // Create a unique key for the path based on its nodes to re-trigger drawing animation
  const pathKey = `path-${floor.level}-${floorPath.map(n => n.id).join('-')}`;
  
  return (
    <div className="relative w-full aspect-[4/3] bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05),inset_0_2px_10px_rgba(0,0,0,0.02)] border border-slate-100 overflow-hidden group">
      <svg 
        viewBox="0 0 1000 400" 
        className="w-full h-full select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <filter id="roomShadow" x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.1" />
          </filter>
        </defs>

        {/* Animated Background Corridors */}
        <path 
          key={`bg-${floor.level}`}
          d={floor.svgPath} 
          fill="#fcfcfd" 
          stroke="#e2e8f0" 
          strokeWidth="16" 
          strokeLinejoin="round"
          className="floor-draw-path transition-all duration-700 ease-in-out"
        />

        {/* Room Connections/Nodes Layer */}
        {floor.rooms.map((room, index) => {
          const isSelected = destination?.id === room.id;
          const isRoom = room.type === NodeType.ROOM || room.type === NodeType.FACILITY;
          const isStair = room.type === NodeType.STAIRS;
          const isHallway = room.type === NodeType.HALLWAY;
          const isEntrance = room.type === NodeType.ENTRANCE;
          const isBridge = room.name.toLowerCase().includes('bridge');
          
          if (!isRoom && !isStair && !isHallway && !isEntrance) return null;

          // Large sizes for production wayfinding
          // If it's a bridge hallway, we give it a slightly larger interactive area than a normal hallway
          const radius = isSelected ? "42" : (isStair ? "36" : (isBridge ? "16" : (isHallway ? "10" : "32")));
          const textOffset = isSelected ? 72 : 64;

          return (
            <g 
              key={`${floor.level}-${room.id}`} 
              className="cursor-pointer transition-all duration-300 room-fade-in"
              style={{ animationDelay: `${index * 0.03}s` }}
              onClick={() => onRoomSelect(room)}
            >
              <circle 
                cx={room.coords.x} 
                cy={room.coords.y} 
                r={radius} 
                fill={isSelected ? "#ea580c" : (isStair ? "#334155" : (isBridge ? "#f1f5f9" : (isHallway ? "#f8fafc" : "#fb923c")))}
                stroke={isSelected ? "#ffedd5" : (isStair ? "#e2e8f0" : (isBridge ? "#cbd5e1" : "transparent"))}
                strokeWidth={isSelected ? "8" : (isStair ? "4" : (isBridge ? "2" : "0"))}
                filter={isSelected ? "url(#glow)" : "none"}
                className={`${isSelected ? "scale-110" : "hover:scale-105 active:scale-90"} transition-all duration-300`}
              />
              
              {/* Text is rendered for Rooms, Stairs, Entrances, and the Bridge way */}
              {(!isHallway || isBridge) && (
                <>
                  <text 
                    x={room.coords.x} 
                    y={room.coords.y - textOffset} 
                    textAnchor="middle" 
                    className={`text-[24px] font-[1000] select-none transition-all ${
                      isSelected ? "fill-orange-600 scale-110" : (isStair ? "fill-slate-700" : (isBridge ? "fill-slate-500" : "fill-slate-900"))
                    }`}
                  >
                    {room.name.split(' (')[0]}
                  </text>
                  {room.name.includes('(') && (
                    <text 
                      x={room.coords.x} 
                      y={room.coords.y - (textOffset - 22)} 
                      textAnchor="middle" 
                      className={`text-[16px] font-black select-none transition-all ${isSelected ? "fill-orange-400" : "fill-slate-400"}`}
                    >
                      {room.name.match(/\(([^)]+)\)/)?.[0]}
                    </text>
                  )}
                </>
              )}
            </g>
          );
        })}

        {/* Active Path Layer */}
        {floorPath.length > 1 && (
          <path
            key={pathKey}
            d={`M ${floorPath.map(n => `${n.coords.x} ${n.coords.y}`).join(' L ')}`}
            fill="none"
            stroke="url(#pathGradient)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="path-animation"
            filter="url(#glow)"
          />
        )}

        {/* User Location Indicator */}
        {userLocation && userLocation.floor === floor.level && (
          <g className="transition-all duration-700">
            <circle 
              cx={userLocation.coords.x} 
              cy={userLocation.coords.y} 
              r="52" 
              fill="#ef4444" 
              className="pulse-animation opacity-20" 
            />
            <circle 
              cx={userLocation.coords.x} 
              cy={userLocation.coords.y} 
              r="22" 
              fill="#ef4444" 
              stroke="#fff"
              strokeWidth="6"
              className="drop-shadow-2xl"
            />
          </g>
        )}

        {/* Destination Marker */}
        {destination && destination.floor === floor.level && (
          <g className="transition-all duration-500 animate-bounce" style={{ animationDuration: '2s' }}>
            <path 
              d="M 0,0 C -8,-24 -16,-24 -16,-32 A 16,16 0 1 1 16,-32 C 16,-24 8,-24 0,0 Z" 
              fill="#ea580c" 
              transform={`translate(${destination.coords.x}, ${destination.coords.y}) scale(3.5)`}
              filter="url(#roomShadow)"
            />
            <circle cx={destination.coords.x} cy={destination.coords.y - 110} r="10" fill="#fff" />
          </g>
        )}
      </svg>
    </div>
  );
};

export default CampusMap;
