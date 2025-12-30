
import { MapNode, Edge, CampusData } from '../types';

export const findShortestPath = (
  startNodeId: string, 
  endNodeId: string, 
  campusData: CampusData
): MapNode[] => {
  const nodes = campusData.floors.flatMap(f => f.rooms);
  const nodeMap = new Map<string, MapNode>(nodes.map(n => [n.id, n]));
  
  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const unvisited = new Set<string>();

  nodes.forEach(node => {
    distances.set(node.id, Infinity);
    previous.set(node.id, null);
    unvisited.add(node.id);
  });

  distances.set(startNodeId, 0);

  while (unvisited.size > 0) {
    let currentId = Array.from(unvisited).reduce((a, b) => 
      (distances.get(a) || Infinity) < (distances.get(b) || Infinity) ? a : b
    );

    if (currentId === endNodeId || distances.get(currentId) === Infinity) break;

    unvisited.delete(currentId);

    const neighbors = campusData.edges.filter(e => e.from === currentId || e.to === currentId);
    
    neighbors.forEach(edge => {
      const neighborId = edge.from === currentId ? edge.to : edge.from;
      if (!unvisited.has(neighborId)) return;

      const alt = (distances.get(currentId) || 0) + edge.weight;
      if (alt < (distances.get(neighborId) || Infinity)) {
        distances.set(neighborId, alt);
        previous.set(neighborId, currentId);
      }
    });
  }

  const path: MapNode[] = [];
  let curr: string | null = endNodeId;
  while (curr) {
    const node = nodeMap.get(curr);
    if (node) path.unshift(node);
    curr = previous.get(curr) || null;
  }

  return path[0]?.id === startNodeId ? path : [];
};

export const generateInstructions = (path: MapNode[]): string[] => {
  if (path.length < 2) return ["You have reached your destination."];
  
  const instructions: string[] = [];
  let currentFloor = path[0].floor;

  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to = path[i + 1];

    if (to.floor !== from.floor) {
      instructions.push(`Take the ${from.name} to floor ${to.floor + 1}.`);
      currentFloor = to.floor;
    } else {
      instructions.push(`Go from ${from.name} towards ${to.name}.`);
    }
  }

  instructions.push("You will reach your destination.");
  return Array.from(new Set(instructions)); // Simple dedupe
};

export const speakInstructions = (text: string, lang: string = 'en-US') => {
  if (!window.speechSynthesis) return;
  
  // Clean up existing speech
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Try to find a Malayalam voice if requested
  if (lang === 'ml-IN') {
    const voices = window.speechSynthesis.getVoices();
    const mlVoice = voices.find(v => v.lang.includes('ml'));
    if (mlVoice) utterance.voice = mlVoice;
  }

  window.speechSynthesis.speak(utterance);
};
