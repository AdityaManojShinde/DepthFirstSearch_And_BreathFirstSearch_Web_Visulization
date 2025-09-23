import { useState, useEffect, useCallback } from 'react';
import { AnimationState, AnimationStep } from '../types';

export const useAnimation = () => {
  const [animation, setAnimation] = useState<AnimationState>({
    isActive: false,
    algorithm: null,
    steps: [],
    currentStep: 0,
    speed: 500,
    visited: new Set(),
    visiting: null,
    dataStructure: [],
    path: [],
  });

  const [currentCodeLine, setCurrentCodeLine] = useState<number>(-1);

  const generateBfsSteps = useCallback((startNode: number, adjList: Map<number, number[]>) => {
    const steps: AnimationStep[] = [];
    const visited = new Set<number>();
    const queue = [startNode];
    const path: number[] = [];
    
    steps.push({ visited: new Set(), visiting: null, dataStructure: [...queue], path: [], codeLine: 1 });
    
    while (queue.length > 0) {
      steps.push({ visited: new Set(visited), visiting: null, dataStructure: [...queue], path: [...path], codeLine: 3 });
      
      const currentNode = queue.shift()!;
      steps.push({ visited: new Set(visited), visiting: currentNode, dataStructure: [...queue], path: [...path], codeLine: 4 });
      
      if (visited.has(currentNode)) continue;

      visited.add(currentNode);
      path.push(currentNode);
      steps.push({ visited: new Set(visited), visiting: currentNode, dataStructure: [...queue], path: [...path], codeLine: 6 });

      const neighbors = (adjList.get(currentNode) || []).sort((a,b) => a - b);
      steps.push({ visited: new Set(visited), visiting: currentNode, dataStructure: [...queue], path: [...path], codeLine: 7 });
      
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          queue.push(neighbor);
          steps.push({ visited: new Set(visited), visiting: currentNode, dataStructure: [...queue], path: [...path], codeLine: 9 });
        }
      }
    }
    
    steps.push({ visited: new Set(visited), visiting: null, dataStructure: [], path: [...path], codeLine: -1 });
    
    setAnimation(prev => ({ ...prev, isActive: true, algorithm: 'BFS', steps, currentStep: 0 }));
  }, []);

  const generateDfsSteps = useCallback((startNode: number, adjList: Map<number, number[]>) => {
    const steps: AnimationStep[] = [];
    const visited = new Set<number>();
    const stack = [startNode];
    const path: number[] = [];
    
    steps.push({ visited: new Set(), visiting: null, dataStructure: [...stack], path: [], codeLine: 1 });
    
    while (stack.length > 0) {
      steps.push({ visited: new Set(visited), visiting: null, dataStructure: [...stack], path: [...path], codeLine: 3 });
      
      const currentNode = stack.pop()!;
      steps.push({ visited: new Set(visited), visiting: currentNode, dataStructure: [...stack], path: [...path], codeLine: 4 });

      if (visited.has(currentNode)) continue;

      visited.add(currentNode);
      path.push(currentNode);
      steps.push({ visited: new Set(visited), visiting: currentNode, dataStructure: [...stack], path: [...path], codeLine: 6 });
      
      const neighbors = (adjList.get(currentNode) || []).sort((a,b) => b-a);
      steps.push({ visited: new Set(visited), visiting: currentNode, dataStructure: [...stack], path: [...path], codeLine: 7 });
      
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          stack.push(neighbor);
          steps.push({ visited: new Set(visited), visiting: currentNode, dataStructure: [...stack], path: [...path], codeLine: 9 });
        }
      }
    }
    
    steps.push({ visited: new Set(visited), visiting: null, dataStructure: [], path: [...path], codeLine: -1 });
    
    setAnimation(prev => ({ ...prev, isActive: true, algorithm: 'DFS', steps, currentStep: 0 }));
  }, []);

  const resetAnimation = useCallback(() => {
    setAnimation(prev => ({
      isActive: false,
      algorithm: null,
      steps: [],
      currentStep: 0,
      speed: prev.speed,
      visited: new Set(),
      visiting: null,
      dataStructure: [],
      path: [],
    }));
    setCurrentCodeLine(-1);
  }, []);

  const setSpeed = useCallback((speed: number) => {
    setAnimation(prev => ({ ...prev, speed }));
  }, []);

  useEffect(() => {
    if (!animation.isActive || animation.currentStep >= animation.steps.length) {
      if (animation.isActive) {
        setTimeout(() => {
          const finalStep = animation.steps[animation.steps.length - 1];
          if (finalStep) {
            setAnimation(prev => ({ ...prev, ...finalStep, visiting: null }));
            setCurrentCodeLine(-1);
          }
        }, animation.speed);
      }
      return;
    }

    const timer = setTimeout(() => {
      const step = animation.steps[animation.currentStep];
      setAnimation(prev => ({
        ...prev,
        ...step,
        currentStep: prev.currentStep + 1
      }));
      setCurrentCodeLine(step.codeLine || -1);
    }, animation.speed);

    return () => clearTimeout(timer);
  }, [animation.isActive, animation.currentStep, animation.steps, animation.speed]);

  return {
    animation,
    currentCodeLine,
    generateBfsSteps,
    generateDfsSteps,
    resetAnimation,
    setSpeed
  };
};
