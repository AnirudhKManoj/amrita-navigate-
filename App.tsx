
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, MapPin, Navigation, ChevronRight, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { CAMPUS_DATA } from './data/campusData';
import { MapNode, NavigationState } from './types';
import { findShortestPath, generateInstructions, speakInstructions } from './utils/navigationUtils';
import CampusMap from './components/CampusMap';

const App: React.FC = () => {
  const [navState, setNavState] = useState<NavigationState>({
    currentFloor: 0,
    startNode: null,
    destinationNode: null,
    path: [],
    instructions: []
  });
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  
  // Track previous floor to determine animation direction
  const prevFloorRef = useRef<number | null>(null);
  const [transitionClass, setTransitionClass] = useState('floor-transition-init');
  
  // Ref to prevent repeating the same instruction
  const lastSpokenInstructionRef = useRef<string>('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hereId = params.get('here');
    if (hereId) {
      const node = CAMPUS_DATA.floors.flatMap(f => f.rooms).find(r => r.id === hereId);
      if (node) {
        setNavState(prev => ({
          ...prev,
          startNode: node,
          currentFloor: node.floor
        }));
      }
    } else {
      const entrance = CAMPUS_DATA.floors[0].rooms.find(r => r.id === 'G_ENTRANCE');
      if (entrance) {
        setNavState(prev => ({ ...prev, startNode: entrance }));
      }
    }
  }, []);

  useEffect(() => {
    if (navState.startNode && navState.destinationNode) {
      const path = findShortestPath(navState.startNode.id, navState.destinationNode.id, CAMPUS_DATA);
      const instructions = generateInstructions(path);
      setNavState(prev => ({ ...prev, path, instructions }));
    }
  }, [navState.startNode, navState.destinationNode]);

  // Synchronized Voice Guidance Effect
  useEffect(() => {
    if (isVoiceEnabled && navState.instructions.length > 0) {
      const activeInstruction = navState.instructions[0];
      if (activeInstruction !== lastSpokenInstructionRef.current) {
        speakInstructions(activeInstruction, 'ml-IN');
        lastSpokenInstructionRef.current = activeInstruction;
      }
    }
  }, [navState.instructions, isVoiceEnabled]);

  // Effect to update transition class based on floor direction
  useEffect(() => {
    if (prevFloorRef.current !== null && prevFloorRef.current !== navState.currentFloor) {
      if (navState.currentFloor > prevFloorRef.current) {
        setTransitionClass('floor-transition-up');
      } else {
        setTransitionClass('floor-transition-down');
      }
    }
    prevFloorRef.current = navState.currentFloor;
  }, [navState.currentFloor]);

  const allRooms = useMemo(() => 
    CAMPUS_DATA.floors.flatMap(f => f.rooms).filter(r => r.type !== 'HALLWAY'), 
  []);

  const filteredRooms = allRooms.filter(r => 
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectDestination = (node: MapNode) => {
    setNavState(prev => ({ 
      ...prev, 
      destinationNode: node,
      currentFloor: node.floor
    }));
    setIsSearchOpen(false);
    // Reset last spoken when a new destination is picked
    lastSpokenInstructionRef.current = '';
  };

  const handleFloorChange = (level: number) => {
    setNavState(prev => ({ ...prev, currentFloor: level }));
  };

  const currentFloorData = CAMPUS_DATA.floors.find(f => f.level === navState.currentFloor)!;

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 relative overflow-hidden shadow-2xl antialiased">
      {/* Top Header - Glass Effect */}
      <header className="px-6 py-6 bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-20 flex justify-between items-center shadow-sm">
        <div className="flex flex-col">
          <h1 className="text-3xl font-[1000] text-orange-600 flex items-center gap-2.5 tracking-tighter">
            <Navigation className="w-9 h-9 fill-orange-500/10 stroke-[3px]" /> 
            Amrita Navigate
          </h1>
          <p className="text-[12px] text-slate-400 font-black uppercase tracking-[0.25em] ml-1">Vigyan Manthan Assistant</p>
        </div>
        <button 
          onClick={() => setIsSearchOpen(true)}
          className="p-3.5 bg-orange-600 rounded-[20px] text-white hover:bg-orange-700 shadow-[0_8px_20px_-4px_rgba(234,88,12,0.4)] transition-all active:scale-95"
        >
          <Search className="w-6 h-6 stroke-[2.5px]" />
        </button>
      </header>

      {/* Main Experience View */}
      <main className="flex-1 relative flex flex-col p-5 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="bg-white px-5 py-2.5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.03)] flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(234,88,12,0.4)]"></div>
            <span className="text-lg font-black text-slate-800 tracking-tight">{currentFloorData.name}</span>
          </div>
          
          <div className="flex gap-2">
            {[...CAMPUS_DATA.floors].map(f => (
              <button
                key={f.level}
                onClick={() => handleFloorChange(f.level)}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black transition-all duration-300 active:scale-90 ${
                  navState.currentFloor === f.level 
                    ? 'bg-orange-600 text-white shadow-[0_10px_25px_-5px_rgba(234,88,12,0.5)] scale-110' 
                    : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                }`}
              >
                {f.level === 0 ? 'G' : f.level}
              </button>
            ))}
          </div>
        </div>

        {/* Key forces the animation to re-trigger on floor change */}
        <div 
          key={navState.currentFloor}
          className={`flex-1 flex flex-col justify-center py-4 ${transitionClass}`}
        >
          <CampusMap 
            floor={currentFloorData}
            userLocation={navState.startNode}
            destination={navState.destinationNode}
            path={navState.path}
            onRoomSelect={handleSelectDestination}
          />
        </div>

        {/* Dynamic Legend */}
        <div className="mt-6 flex justify-around p-4 bg-white/50 rounded-3xl border border-slate-100 text-[12px] font-black uppercase tracking-wider text-slate-500 backdrop-blur-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse border-2 border-white shadow-sm"></div>
            <span>You</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-4 h-4 rounded-full bg-orange-400 border-2 border-white shadow-sm"></div>
            <span>Rooms</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-4 h-4 rounded-full bg-slate-400 border-2 border-white shadow-sm"></div>
            <span>Stairs</span>
          </div>
        </div>
      </main>

      {/* Advanced Navigation Panel */}
      {navState.destinationNode && (
        <div className="bg-white border-t-2 border-slate-50 p-7 shadow-[0_-20px_40px_-20px_rgba(0,0,0,0.15)] rounded-t-[3.5rem] max-h-[55vh] overflow-y-auto animate-in slide-in-from-bottom duration-700">
          <div className="flex justify-between items-start mb-8">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <div className="px-3 py-1 bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest rounded-full">Active Route</div>
              </div>
              <h2 className="text-3xl font-[1000] text-slate-900 leading-[1.1] tracking-tight">
                {navState.destinationNode.name}
              </h2>
            </div>
            <div className="flex gap-3 ml-4">
              <button 
                onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                className={`p-4.5 rounded-[28px] transition-all active:scale-95 shadow-sm ${isVoiceEnabled ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700'}`}
                title={isVoiceEnabled ? "Mute Voice Guidance" : "Enable Voice Guidance"}
              >
                {isVoiceEnabled ? <Volume2 className="w-8 h-8 stroke-[2.5px]" /> : <VolumeX className="w-8 h-8 stroke-[2.5px]" />}
              </button>
              <button 
                onClick={() => setNavState(prev => ({ ...prev, destinationNode: null, path: [], instructions: [] }))}
                className="p-4.5 bg-slate-100 text-slate-500 rounded-[28px] hover:bg-slate-200 transition-all active:scale-95 font-black text-xs uppercase"
              >
                End
              </button>
            </div>
          </div>
          
          <div className="space-y-8">
            {navState.instructions.map((step, i) => (
              <div key={i} className="flex gap-6 items-start group">
                <div className="flex flex-col items-center gap-2 mt-2">
                  <div className={`w-6 h-6 rounded-full border-4 shadow-sm transition-all duration-500 ${i === 0 ? 'bg-orange-600 border-orange-200 scale-125' : 'bg-slate-200 border-white'}`}></div>
                  {i < navState.instructions.length - 1 && <div className="w-1.5 h-12 bg-slate-100 rounded-full"></div>}
                </div>
                <div className="flex-1 py-1">
                  <p className={`text-xl leading-snug transition-all ${i === 0 ? 'font-black text-slate-900 scale-105 origin-left' : 'font-bold text-slate-400'}`}>
                    {step}
                  </p>
                </div>
                {i === 0 && <ArrowRight className="w-6 h-6 text-orange-500 animate-bounce mt-2" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Enhanced Search Experience */}
      {isSearchOpen && (
        <div className="absolute inset-0 bg-white z-50 flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500">
          <div className="p-7 border-b flex items-center gap-5 bg-slate-50/50">
            <button onClick={() => setIsSearchOpen(false)} className="p-3.5 hover:bg-white hover:shadow-sm rounded-full transition-all active:scale-90">
              <ChevronRight className="w-9 h-9 rotate-180 stroke-[3px]" />
            </button>
            <div className="flex-1 relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
              <input 
                autoFocus
                type="text" 
                placeholder="Find any room..."
                className="w-full bg-white border-2 border-slate-100 rounded-[32px] py-5 pl-14 pr-8 text-xl font-black focus:ring-8 focus:ring-orange-500/5 focus:border-orange-500 shadow-xl outline-none transition-all placeholder:text-slate-300"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {filteredRooms.length > 0 ? (
              filteredRooms.map(room => (
                <button
                  key={room.id}
                  onClick={() => handleSelectDestination(room)}
                  className="w-full p-6 flex items-center gap-6 border-2 border-transparent hover:border-orange-100 hover:bg-orange-50 rounded-[40px] transition-all group shadow-sm bg-white"
                >
                  <div className="w-20 h-20 rounded-[32px] bg-orange-50 flex items-center justify-center text-orange-600 shrink-0 group-hover:bg-orange-600 group-hover:text-white transition-all duration-300">
                    <MapPin className="w-9 h-9 stroke-[2.5px]" />
                  </div>
                  <div className="text-left overflow-hidden">
                    <p className="text-2xl font-black text-slate-900 truncate tracking-tight">{room.name}</p>
                    <p className="text-sm text-slate-400 uppercase font-black tracking-widest mt-1.5 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-slate-200"></span>
                      Floor {room.floor === 0 ? 'Ground' : room.floor}
                    </p>
                  </div>
                  <ChevronRight className="ml-auto w-8 h-8 text-slate-200 group-hover:text-orange-500 transition-all" />
                </button>
              ))
            ) : (
              <div className="p-20 text-center flex flex-col items-center">
                <div className="w-32 h-32 rounded-full bg-slate-50 flex items-center justify-center text-slate-200 mb-8 border-4 border-dashed border-slate-100">
                  <Search className="w-16 h-16" />
                </div>
                <p className="text-2xl font-black text-slate-900 tracking-tight">No rooms found</p>
                <p className="text-slate-400 font-bold mt-3 max-w-[200px] mx-auto leading-relaxed">Try searching for a class name or floor number.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
