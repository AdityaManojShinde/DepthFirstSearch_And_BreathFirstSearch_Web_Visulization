export interface Node {
  id: number;
  x: number;
  y: number;
}

export interface Edge {
  source: number;
  target: number;
}

export interface AnimationState {
  isActive: boolean;
  algorithm: 'BFS' | 'DFS' | null;
  steps: AnimationStep[];
  currentStep: number;
  speed: number;
  visited: Set<number>;
  visiting: number | null;
  dataStructure: number[];
  path: number[];
}

export interface AnimationStep {
  visited: Set<number>;
  visiting: number | null;
  dataStructure: number[];
  path: number[];
  codeLine?: number;
}

export interface ViewState {
  isDragging: boolean;
  isPanning: boolean;
  draggedNodeId: number | null;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
}

export interface Transform {
  x: number;
  y: number;
  k: number;
}

export type Mode = 'none' | 'addNode' | 'addEdge' | 'setStart';

export type NodeLabelType = 'numbers' | 'alphabet';
