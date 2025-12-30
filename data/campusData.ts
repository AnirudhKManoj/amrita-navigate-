
import { CampusData, NodeType } from '../types';

export const CAMPUS_DATA: CampusData = {
  floors: [
    {
      level: 0,
      name: "Ground Floor",
      svgPath: "M 150 180 L 850 180 L 850 220 L 150 220 Z",
      rooms: [
        { id: "G_ENTRANCE", name: "Main Entrance", floor: 0, type: NodeType.ENTRANCE, coords: { x: 500, y: 220 } },
        { id: "G_STAIR_L", name: "Left Staircase", floor: 0, type: NodeType.STAIRS, coords: { x: 150, y: 200 } },
        { id: "G_STAIR_R", name: "Right Staircase", floor: 0, type: NodeType.STAIRS, coords: { x: 850, y: 200 } },
        { id: "G_LOBBY", name: "Ground Lobby", floor: 0, type: NodeType.HALLWAY, coords: { x: 500, y: 200 } },
      ]
    },
    {
      level: 1,
      name: "First Floor",
      // SVG path updated to have a corridor at y=250 and a bridge extension popping up
      svgPath: "M 150 230 L 650 230 L 650 110 L 780 110 L 780 230 L 850 230 L 850 270 L 150 270 Z",
      rooms: [
        { id: "F1_STAIR_L", name: "Left Staircase", floor: 1, type: NodeType.STAIRS, coords: { x: 150, y: 250 } },
        { id: "F1_STAIR_R", name: "Right Staircase", floor: 1, type: NodeType.STAIRS, coords: { x: 850, y: 250 } },
        
        { id: "F1_GHOST", name: "Ghost House (+2 Commerce)", floor: 1, type: NodeType.ROOM, coords: { x: 250, y: 150 } },
        { id: "F1_BIO", name: "Biology (+1 Commerce)", floor: 1, type: NodeType.ROOM, coords: { x: 400, y: 150 } },
        { id: "F1_STAFF", name: "Malayalam & English (Staff Room)", floor: 1, type: NodeType.ROOM, coords: { x: 550, y: 150 } },
        
        // Bridge is the 'way' leading up
        { id: "F1_BRIDGE", name: "Bridge", floor: 1, type: NodeType.HALLWAY, coords: { x: 715, y: 180 } },
        // IT room is at the end of the bridge
        { id: "F1_IT", name: "IT Room (Saraswatam)", floor: 1, type: NodeType.ROOM, coords: { x: 715, y: 80 } },
        
        { id: "F1_CHEM", name: "Chemistry (Class 9)", floor: 1, type: NodeType.ROOM, coords: { x: 250, y: 350 } },
        { id: "F1_MATHS", name: "Maths (+1 Science, +2 Science)", floor: 1, type: NodeType.ROOM, coords: { x: 600, y: 350 } },
        
        { id: "F1_H1", name: "Corridor", floor: 1, type: NodeType.HALLWAY, coords: { x: 400, y: 250 } },
        { id: "F1_H2", name: "Corridor", floor: 1, type: NodeType.HALLWAY, coords: { x: 550, y: 250 } },
        { id: "F1_H3", name: "Corridor", floor: 1, type: NodeType.HALLWAY, coords: { x: 715, y: 250 } },
      ]
    },
    {
      level: 2,
      name: "Second Floor",
      svgPath: "M 150 180 L 850 180 L 850 220 L 150 220 Z",
      rooms: [
        { id: "F2_STAIR_L", name: "Left Staircase", floor: 2, type: NodeType.STAIRS, coords: { x: 150, y: 200 } },
        { id: "F2_STAIR_R", name: "Right Staircase", floor: 2, type: NodeType.STAIRS, coords: { x: 850, y: 200 } },
        
        { id: "F2_SANS", name: "Sanskrit (Class 5)", floor: 2, type: NodeType.ROOM, coords: { x: 250, y: 100 } },
        { id: "F2_PHYS", name: "Physics", floor: 2, type: NodeType.ROOM, coords: { x: 250, y: 300 } },
        
        { id: "F2_SOC1", name: "Social Science A", floor: 2, type: NodeType.ROOM, coords: { x: 400, y: 100 } },
        { id: "F2_SOC2", name: "Social Science B", floor: 2, type: NodeType.ROOM, coords: { x: 550, y: 100 } },
        { id: "F2_SOC4", name: "Social Science D", floor: 2, type: NodeType.ROOM, coords: { x: 750, y: 300 } },
        
        { id: "F2_H1", name: "Corridor", floor: 2, type: NodeType.HALLWAY, coords: { x: 500, y: 200 } },
      ]
    }
  ],
  edges: [
    { from: "G_ENTRANCE", to: "G_LOBBY", weight: 5 },
    { from: "G_LOBBY", to: "G_STAIR_L", weight: 10 },
    { from: "G_LOBBY", to: "G_STAIR_R", weight: 10 },
    
    { from: "F1_STAIR_L", to: "F1_GHOST", weight: 8 },
    { from: "F1_STAIR_L", to: "F1_CHEM", weight: 8 },
    { from: "F1_GHOST", to: "F1_H1", weight: 10 },
    { from: "F1_H1", to: "F1_BIO", weight: 5 },
    { from: "F1_BIO", to: "F1_STAFF", weight: 8 },
    { from: "F1_STAFF", to: "F1_BRIDGE", weight: 5 },
    { from: "F1_BRIDGE", to: "F1_IT", weight: 10 },
    { from: "F1_H1", to: "F1_H2", weight: 10 },
    { from: "F1_H2", to: "F1_STAFF", weight: 5 },
    { from: "F1_H2", to: "F1_MATHS", weight: 5 },
    { from: "F1_H2", to: "F1_H3", weight: 10 },
    { from: "F1_H3", to: "F1_BRIDGE", weight: 5 },
    { from: "F1_H3", to: "F1_STAIR_R", weight: 10 },
    
    { from: "F2_STAIR_L", to: "F2_SANS", weight: 8 },
    { from: "F2_STAIR_L", to: "F2_PHYS", weight: 8 },
    { from: "F2_SANS", to: "F2_SOC1", weight: 10 },
    { from: "F2_SOC1", to: "F2_SOC2", weight: 10 },
    { from: "F2_SOC2", to: "F2_H1", weight: 10 },
    { from: "F2_H1", to: "F2_SOC4", weight: 15 },
    { from: "F2_SOC4", to: "F2_STAIR_R", weight: 10 },

    { from: "G_STAIR_L", to: "F1_STAIR_L", weight: 20 },
    { from: "F1_STAIR_L", to: "F2_STAIR_L", weight: 20 },
    { from: "G_STAIR_R", to: "F1_STAIR_R", weight: 20 },
    { from: "F1_STAIR_R", to: "F2_STAIR_R", weight: 20 },
  ]
};
