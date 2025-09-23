import { Node, Edge } from '../types';

export const useGraphGenerator = () => {
  const generateRandomGraph = (): { nodes: Node[], edges: Edge[] } => {
    const nodeCount = 8;
    const nodes: Node[] = [];
    
    for (let i = 1; i <= nodeCount; i++) {
      nodes.push({
        id: i,
        x: 100 + (i % 4) * 150 + Math.random() * 50,
        y: 100 + Math.floor((i - 1) / 4) * 150 + Math.random() * 50,
      });
    }
    
    const edges: Edge[] = [];
    for (let i = 1; i <= nodeCount; i++) {
      const connections = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < connections; j++) {
        const target = Math.floor(Math.random() * nodeCount) + 1;
        if (target !== i && !edges.some(e => 
          (e.source === i && e.target === target) || 
          (e.source === target && e.target === i)
        )) {
          edges.push({ source: i, target });
        }
      }
    }
    
    return { nodes, edges };
  };

  const generateRandomTree = (): { nodes: Node[], edges: Edge[] } => {
    const nodeCount = 7;
    const nodes: Node[] = [];
    
    // Create root
    nodes.push({ id: 1, x: 400, y: 80 });
    
    // Create tree structure
    for (let i = 2; i <= nodeCount; i++) {
      const level = Math.floor(Math.log2(i));
      const posInLevel = i - Math.pow(2, level);
      const totalInLevel = Math.pow(2, level);
      
      nodes.push({
        id: i,
        x: 200 + (posInLevel * 400) / Math.max(1, totalInLevel - 1),
        y: 80 + level * 100,
      });
    }
    
    const edges: Edge[] = [];
    for (let i = 2; i <= nodeCount; i++) {
      const parent = Math.floor(i / 2);
      edges.push({ source: parent, target: i });
    }
    
    return { nodes, edges };
  };

  return { generateRandomGraph, generateRandomTree };
};
