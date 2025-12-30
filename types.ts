
export type Point = {
  x: number;
  y: number;
};

export enum NodeType {
  ROOM = 'ROOM',
  HALLWAY = 'HALLWAY',
  STAIRS = 'STAIRS',
  ENTRANCE = 'ENTRANCE',
  FACILITY = 'FACILITY'
}

export interface MapNode {
  id: string;
  name: string;
  floor: number;
  type: NodeType;
  coords: Point;
  description?: string;
}

export interface Edge {
  from: string;
  to: string;
  weight: number;
}

export interface FloorData {
  level: number;
  name: string;
  svgPath: string; // The outline of the floor corridors
  rooms: MapNode[];
}

export interface CampusData {
  floors: FloorData[];
  edges: Edge[];
}

export interface NavigationState {
  currentFloor: number;
  startNode: MapNode | null;
  destinationNode: MapNode | null;
  path: MapNode[];
  instructions: string[];
}
