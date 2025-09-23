import { useState, useMemo } from 'react';
import { Node, Edge } from '../types';

export const useGraph = () => {
  const [nodes, setNodes] = useState<Node[]>([
    { id: 1, x: 150, y: 200 }, { id: 2, x: 300, y: 100 },
    { id: 3, x: 300, y: 300 }, { id: 4, x: 450, y: 100 },
    { id: 5, x: 450, y: 300 }, { id: 6, x: 600, y: 200 },
  ]);
  
  const [edges, setEdges] = useState<Edge[]>([
    { source: 1, target: 2 }, { source: 1, target: 3 },
    { source: 2, target: 4 }, { source: 2, target: 3 },
    { source: 3, target: 5 }, { source: 4, target: 6 },
    { source: 5, target: 6 },
  ]);
  
  const [nextNodeId, setNextNodeId] = useState(7);

  const adjList = useMemo(() => {
    const list = new Map<number, number[]>();
    nodes.forEach(node => list.set(node.id, []));
    edges.forEach(edge => {
      list.get(edge.source)?.push(edge.target);
      list.get(edge.target)?.push(edge.source);
    });
    return list;
  }, [nodes, edges]);

  const addNode = (x: number, y: number) => {
    const newNode = { id: nextNodeId, x, y };
    setNodes([...nodes, newNode]);
    setNextNodeId(prev => prev + 1);
  };

  const addEdge = (source: number, target: number) => {
    if (source !== target && !edges.some(e => 
      (e.source === source && e.target === target) || 
      (e.source === target && e.target === source)
    )) {
      setEdges([...edges, { source, target }]);
    }
  };

  const updateNodePosition = (nodeId: number, x: number, y: number) => {
    setNodes(nodes.map(n => n.id === nodeId ? { ...n, x, y } : n));
  };

  const clearGraph = () => {
    setNodes([]);
    setEdges([]);
    setNextNodeId(1);
  };

  return {
    nodes,
    edges,
    adjList,
    addNode,
    addEdge,
    updateNodePosition,
    clearGraph,
    setNodes,
    setEdges
  };
};
