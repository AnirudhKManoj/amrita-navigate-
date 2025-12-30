
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, MapPin, Navigation, ChevronRight, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { CAMPUS_DATA } from './data/campusData.ts';
import { MapNode, NavigationState, NodeType } from './types.ts';
import { findShortestPath, generateInstructions, speakInstructions } from './utils/navigationUtils.ts';
import CampusMap from './components/CampusMap.tsx';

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
  
  const prevFloorRef = useRef<number | null>(null);
  const [transitionClass, setTransitionClass] = useState('floor-transition-init');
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

  useEffect(() => {
    if (isVoiceEnabled && navState.instructions.length > 0) {
      const activeInstruction = navState.instructions[0];
      if (activeInstruction !== lastSpokenInstructionRef.current) {
        speakInstructions(activeInstruction, 'ml-IN');
        lastSpokenInstructionRef.current = activeInstruction;
      }
    }
  }, [navState.instructions, isVoiceEnabled]);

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
    CAMPUS_DATA.floors.flatMap(f => f.rooms).filter(r => r.type !== NodeType.HALLWAY), 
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
    lastSpokenInstructionRef.current = '';
  };

  const handleFloorChange = (level: number) => {
    setNavState(prev => ({ ...prev, currentFloor: level }));
  };

  const currentFloorData = CAMPUS_DATA.floors.find(f => f.level === navState.currentFloor)!;

  // Adding missing closing logic and default export
  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 relative overflow-hidden shadow-2xl antialiased">
      <header className="px-6 py-6 bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-20 flex justify-between items-center shadow-sm">
        <div className="flex flex-col">
          <h1 className="text-3xl font-[1000] text-orange-600 flex items-center gap-2.5 tracking-tighter">
            <Navigation className="w-9 h-9 fill-orange-500/10 stroke-[3px]" /> 
            Amrita Navigate
          </h1>
          <p className="text-[12px] text-slate-400 font-black uppercase tracking-[0.25em] ml-1">Vigyan Manthan Assistant</p>
        </div>
        <button 
          onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
          className={`p-3 rounded-2xl transition-all ${isVoiceEnabled ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500'}`}
        >
          {isVoiceEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
        </button>
      </header>

      <main className="flex-1 relative overflow-y-auto px-6 py-4 space-y-6 pb-32">
        {/* Navigation Info */}
        {(navState.startNode || navState.destinationNode) && (
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                <MapPin className="text-orange-600 w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Your Location</p>
                <p className="text-xl font-black text-slate-900 leading-none">{navState.startNode?.name || "Locating..."}</p>
              </div>
            </div>
            
            {navState.destinationNode && (
              <>
                <div className="ml-6 h-4 border-l-2 border-dashed border-slate-200" />
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center">
                    <Navigation className="text-white w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Destination</p>
                    <p className="text-xl font-black text-slate-900 leading-none">{navState.destinationNode.name}</p>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Map View */}
        <div className={transitionClass}>
          <CampusMap 
            floor={currentFloorData}
            userLocation={navState.startNode}
            destination={navState.destinationNode}
            path={navState.path}
            onRoomSelect={handleSelectDestination}
          />
        </div>

        {/* Instructions */}
        {navState.instructions.length > 0 && (
          <div className="space-y-3">
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Route Instructions</p>
            {navState.instructions.map((inst, i) => (
              <div key={i} className="flex items-center gap-4 bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 font-black text-sm">
                  {i + 1}
                </div>
                <p className="text-slate-700 font-bold leading-tight flex-1">{inst}</p>
                <ArrowRight className="w-5 h-5 text-slate-300" />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Navigation Controls */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-6 bg-gradient-to-t from-slate-50 via-slate-50 to-transparent z-10">
        <div className="flex gap-4">
          <button 
            onClick={() => setIsSearchOpen(true)}
            className="flex-1 bg-white h-16 rounded-3xl shadow-lg border border-slate-100 px-6 flex items-center gap-4 group active:scale-95 transition-all"
          >
            <Search className="w-6 h-6 text-slate-400 group-hover:text-orange-500 transition-colors" />
            <span className="text-slate-400 font-bold">Search building...</span>
          </button>
          
          <div className="flex bg-white rounded-3xl shadow-lg border border-slate-100 p-1.5 gap-1">
            {CAMPUS_DATA.floors.map(f => (
              <button
                key={f.level}
                onClick={() => handleFloorChange(f.level)}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-all ${
                  navState.currentFloor === f.level 
                    ? 'bg-orange-600 text-white shadow-md' 
                    : 'text-slate-400 hover:bg-slate-50'
                }`}
              >
                {f.level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search Modal Overlay */}
      {isSearchOpen && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-sm p-6 flex flex-col">
          <div className="bg-white rounded-[2.5rem] flex flex-col max-h-[80vh] shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-4">
              <Search className="w-6 h-6 text-orange-500" />
              <input 
                autoFocus
                type="text"
                placeholder="Where to?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 outline-none text-xl font-bold text-slate-900 placeholder:text-slate-300"
              />
              <button 
                onClick={() => setIsSearchOpen(false)}
                className="text-slate-400 font-black hover:text-slate-600"
              >
                CLOSE
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-2">
              {filteredRooms.map(room => (
                <button
                  key={room.id}
                  onClick={() => handleSelectDestination(room)}
                  className="w-full px-8 py-5 flex items-center justify-between hover:bg-slate-50 active:bg-slate-100 transition-colors border-b border-slate-50 last:border-none"
                >
                  <div className="text-left">
                    <p className="text-lg font-black text-slate-900 leading-tight">{room.name}</p>
                    <p className="text-sm font-bold text-slate-400">Floor {room.floor + 1}</p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-slate-200" />
                </button>
              ))}
              {filteredRooms.length === 0 && (
                <div className="p-12 text-center">
                  <p className="text-slate-300 font-black text-lg">No results found</p>
                </div>
              )}
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsSearchOpen(false)} />
        </div>
      )}
    </div>
  );
};

export default App;
