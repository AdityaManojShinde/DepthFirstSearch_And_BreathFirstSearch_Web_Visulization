'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Header } from './ui/Header';
import { GeneratorButtons } from './controls/GeneratorButtons';
import { CodeVisualization } from './code/CodeVisualization';
import { AnimatedCard } from './data-structures/AnimatedCard';
import { ZoomControls } from './graph/ZoomControls';
import { useGraph } from '../hooks/useGraph';
import { useAnimation } from '../hooks/useAnimation';
import { useGraphGenerator } from '../hooks/useGraphGenerator';
import { useTheme } from '../app/layout';
import { Mode, ViewState, Transform, NodeLabelType } from '../types';

export default function DSAVisualizer() {
  const { isDark } = useTheme();
  const svgRef = useRef<SVGSVGElement>(null);
  
  // Graph management
  const { nodes, edges, adjList, addNode, addEdge, updateNodePosition, clearGraph, setNodes, setEdges } = useGraph();
  
  // Animation management
  const { animation, currentCodeLine, generateBfsSteps, generateDfsSteps, resetAnimation, setSpeed } = useAnimation();
  
  // Graph generators
  const { generateRandomGraph, generateRandomTree } = useGraphGenerator();
  
  // UI state
  const [mode, setMode] = useState<Mode>('none');
  const [edgeStartNode, setEdgeStartNode] = useState<number | null>(null);
  const [startNode, setStartNode] = useState<number | null>(1);
  const [labelType, setLabelType] = useState<NodeLabelType>('numbers');
  
  // Viewport state
  const [transform, setTransform] = useState<Transform>({ x: 0, y: 0, k: 1 });
  const [viewState, setViewState] = useState<ViewState>({
    isDragging: false, isPanning: false, draggedNodeId: null,
    startX: 0, startY: 0, offsetX: 0, offsetY: 0,
  });

  // Helper function to get node label
  const getNodeLabel = (nodeId: number) => {
    if (labelType === 'alphabet') {
      return String.fromCharCode(64 + nodeId); // A=65, so 64+1=A
    }
    return nodeId.toString();
  };

  // SVG coordinate conversion
  const getSVGPoint = useCallback((e: React.MouseEvent, svg: SVGSVGElement) => {
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM()!.inverse());
  }, []);

  // Event handlers
  const handleMouseDownOnCanvas = (e: React.MouseEvent) => {
    if (e.target !== svgRef.current) return;

    if (mode === 'addNode' && !animation.isActive) {
      const point = getSVGPoint(e, svgRef.current!);
      addNode(point.x, point.y);
    } else if (!animation.isActive) {
      setViewState({ ...viewState, isPanning: true, startX: e.clientX, startY: e.clientY });
    }
  };

  const handleMouseDownOnNode = (e: React.MouseEvent, nodeId: number) => {
    e.stopPropagation();
    if (animation.isActive) return;

    if (mode === 'setStart') {
      setStartNode(nodeId);
      setMode('none');
    } else if (mode === 'addEdge') {
      if (!edgeStartNode) {
        setEdgeStartNode(nodeId);
      } else {
        addEdge(edgeStartNode, nodeId);
        setEdgeStartNode(null);
        setMode('none');
      }
    } else {
      const point = getSVGPoint(e, svgRef.current!);
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        setViewState({ 
          ...viewState, 
          isDragging: true, 
          draggedNodeId: nodeId, 
          offsetX: point.x - node.x, 
          offsetY: point.y - node.y 
        });
      }
    }
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (viewState.isDragging && viewState.draggedNodeId !== null) {
      const point = getSVGPoint(e as any, svgRef.current!);
      updateNodePosition(viewState.draggedNodeId, point.x - viewState.offsetX, point.y - viewState.offsetY);
    } else if (viewState.isPanning) {
      const dx = e.clientX - viewState.startX;
      const dy = e.clientY - viewState.startY;
      setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      setViewState(prev => ({ ...prev, startX: e.clientX, startY: e.clientY }));
    }
  }, [viewState, getSVGPoint, updateNodePosition]);

  const handleMouseUp = useCallback(() => {
    setViewState({ 
      isDragging: false, isPanning: false, draggedNodeId: null, 
      startX: 0, startY: 0, offsetX: 0, offsetY: 0 
    });
  }, []);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const zoomFactor = 1.1;
    const centerX = 400;
    const centerY = 300;
    
    const oldScale = transform.k;
    const newScale = e.deltaY < 0 ? oldScale * zoomFactor : oldScale / zoomFactor;
    
    if (newScale < 0.2 || newScale > 5) return;

    const newX = centerX - (centerX - transform.x) * (newScale / oldScale);
    const newY = centerY - (centerY - transform.y) * (newScale / oldScale);
    setTransform({ x: newX, y: newY, k: newScale });
  }, [transform]);

  const handleZoomIn = () => {
    const newScale = Math.min(transform.k * 1.2, 5);
    const centerX = 400;
    const centerY = 300;
    const newX = centerX - (centerX - transform.x) * (newScale / transform.k);
    const newY = centerY - (centerY - transform.y) * (newScale / transform.k);
    setTransform({ x: newX, y: newY, k: newScale });
  };

  const handleZoomOut = () => {
    const newScale = Math.max(transform.k / 1.2, 0.2);
    const centerX = 400;
    const centerY = 300;
    const newX = centerX - (centerX - transform.x) * (newScale / transform.k);
    const newY = centerY - (centerY - transform.y) * (newScale / transform.k);
    setTransform({ x: newX, y: newY, k: newScale });
  };

  const handleResetZoom = () => {
    setTransform({ x: 0, y: 0, k: 1 });
  };

  const getCursorStyle = () => {
    if (viewState.isDragging || viewState.isPanning) return 'grabbing';
    if (mode === 'addNode') return 'crosshair';
    if (mode === 'none' && !animation.isActive) return 'grab';
    return 'default';
  };

  // Algorithm handlers
  const handleRunBFS = () => {
    if (startNode !== null) {
      generateBfsSteps(startNode, adjList);
    }
  };

  const handleRunDFS = () => {
    if (startNode !== null) {
      generateDfsSteps(startNode, adjList);
    }
  };

  const handleClearGraph = () => {
    clearGraph();
    setStartNode(null);
    setTransform({ x: 0, y: 0, k: 1 });
    resetAnimation();
  };

  const handleGenerateRandomGraph = () => {
    const { nodes: newNodes, edges: newEdges } = generateRandomGraph();
    setNodes(newNodes);
    setEdges(newEdges);
    setStartNode(1);
    resetAnimation();
  };

  const handleGenerateRandomTree = () => {
    const { nodes: newNodes, edges: newEdges } = generateRandomTree();
    setNodes(newNodes);
    setEdges(newEdges);
    setStartNode(1);
    resetAnimation();
  };

  // Event listeners
  useEffect(() => {
    const svgElement = svgRef.current;
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    if (svgElement) svgElement.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (svgElement) svgElement.removeEventListener('wheel', handleWheel);
    };
  }, [handleMouseMove, handleMouseUp, handleWheel]);

  const isAddingEdge = mode === 'addEdge' && edgeStartNode !== null;

  return (
    <div className={`${isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-100 text-gray-900'} min-h-screen flex flex-col font-sans`}>
      <Header />
      
      <div className="flex flex-col lg:flex-row flex-grow p-2 md:p-4 gap-2 md:gap-4 overflow-hidden">
        {/* Control Panel */}
        <div className={`w-full lg:w-1/4 xl:w-1/5 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl p-2 md:p-4 flex flex-col gap-2 md:gap-4 order-2 lg:order-1`}>
          <div>
            <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
              Controls
            </h2>
            <div className="grid grid-cols-4 lg:grid-cols-2 gap-1 md:gap-2">
              <button 
                onClick={() => setMode(mode === 'addNode' ? 'none' : 'addNode')} 
                disabled={animation.isActive}
                className={`p-1 md:p-2 flex flex-col items-center justify-center rounded-lg transition-colors duration-200 text-xs font-medium ${
                  mode === 'addNode'
                    ? (isDark ? 'bg-cyan-500 text-white' : 'bg-blue-500 text-white')
                    : (isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')
                } disabled:bg-gray-600 disabled:cursor-not-allowed`}
              >
                Add Node
              </button>
              <button 
                onClick={() => { setMode(mode === 'addEdge' ? 'none' : 'addEdge'); setEdgeStartNode(null); }} 
                disabled={animation.isActive}
                className={`p-1 md:p-2 flex flex-col items-center justify-center rounded-lg transition-colors duration-200 text-xs font-medium ${
                  mode === 'addEdge'
                    ? (isDark ? 'bg-cyan-500 text-white' : 'bg-blue-500 text-white')
                    : (isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')
                } disabled:bg-gray-600 disabled:cursor-not-allowed`}
              >
                Add Edge
              </button>
              <button 
                onClick={() => setMode(mode === 'setStart' ? 'none' : 'setStart')} 
                disabled={animation.isActive}
                className={`p-1 md:p-2 flex flex-col items-center justify-center rounded-lg transition-colors duration-200 text-xs font-medium ${
                  mode === 'setStart'
                    ? (isDark ? 'bg-cyan-500 text-white' : 'bg-blue-500 text-white')
                    : (isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')
                } disabled:bg-gray-600 disabled:cursor-not-allowed`}
              >
                Set Start
              </button>
              <button 
                onClick={handleClearGraph} 
                disabled={animation.isActive}
                className="p-1 md:p-2 flex flex-col items-center justify-center rounded-lg transition-colors duration-200 text-xs font-medium bg-red-600 hover:bg-red-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white"
              >
                Clear All
              </button>
            </div>
          </div>
          
          <div>
            <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
              Algorithms
            </h2>
            <div className="flex flex-col gap-1 md:gap-2">
              <button onClick={handleRunBFS} disabled={animation.isActive || startNode === null} className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-1 md:py-2 px-2 md:px-4 rounded-lg transition-colors duration-200 text-sm md:text-base">
                Run BFS
              </button>
              <button onClick={handleRunDFS} disabled={animation.isActive || startNode === null} className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-1 md:py-2 px-2 md:px-4 rounded-lg transition-colors duration-200 text-sm md:text-base">
                Run DFS
              </button>
              <button onClick={resetAnimation} disabled={!animation.isActive && animation.path.length === 0} className="w-full bg-red-600 hover:bg-red-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-1 md:py-2 px-2 md:px-4 rounded-lg transition-colors duration-200 text-sm md:text-base">
                Reset Animation
              </button>
            </div>
          </div>
          
          <GeneratorButtons
            onGenerateRandomGraph={handleGenerateRandomGraph}
            onGenerateRandomTree={handleGenerateRandomTree}
            disabled={animation.isActive}
          />
          
          <div>
            <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
              Node Labels
            </h2>
            <div className="flex gap-1">
              <button 
                onClick={() => setLabelType('numbers')}
                className={`flex-1 p-1 md:p-2 rounded-lg transition-colors duration-200 text-xs font-medium ${
                  labelType === 'numbers'
                    ? (isDark ? 'bg-cyan-500 text-white' : 'bg-blue-500 text-white')
                    : (isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')
                }`}
              >
                Numbers
              </button>
              <button 
                onClick={() => setLabelType('alphabet')}
                className={`flex-1 p-1 md:p-2 rounded-lg transition-colors duration-200 text-xs font-medium ${
                  labelType === 'alphabet'
                    ? (isDark ? 'bg-cyan-500 text-white' : 'bg-blue-500 text-white')
                    : (isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')
                }`}
              >
                Alphabet
              </button>
            </div>
          </div>
          
          <div>
            <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
              Animation Speed
            </h2>
            <input 
              type="range" 
              min="100" 
              max="950" 
              value={1000 - animation.speed} 
              onChange={(e) => setSpeed(1000 - parseInt(e.target.value, 10))} 
              className={`w-full h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-300'} rounded-lg appearance-none cursor-pointer`} 
            />
          </div>
        </div>

        {/* Graph Canvas */}
        <div className={`flex-grow ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl flex flex-col overflow-hidden relative order-1 lg:order-2 min-h-[300px] lg:min-h-0`}>
          <div className={`p-2 md:p-3 ${isDark ? 'bg-gray-700/50' : 'bg-gray-100/50'} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2`}>
            <p className={`text-base md:text-lg font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
              Graph Canvas
            </p>
            <div className={`text-xs md:text-sm px-2 md:px-3 py-1 rounded-full transition-opacity duration-300 ${
              isAddingEdge 
                ? (isDark ? 'bg-yellow-500/20 text-yellow-300' : 'bg-yellow-200 text-yellow-800') + ' animate-pulse' 
                : 'opacity-0'
            }`}>
              {isAddingEdge ? `Select a second node to connect with Node ${edgeStartNode}` : ''}
            </div>
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'} text-xs md:text-sm`}>
              Start Node: <span className={`font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                {startNode ? getNodeLabel(startNode) : 'Not Set'}
              </span>
            </p>
          </div>
          
          <div className="flex-grow relative w-full h-full">
            <ZoomControls
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onResetZoom={handleResetZoom}
              zoomLevel={transform.k}
            />
            <svg 
              ref={svgRef} 
              className="w-full h-full" 
              onMouseDown={handleMouseDownOnCanvas} 
              style={{ cursor: getCursorStyle() }}
            >
              <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>
                {edges.map((edge, i) => {
                  const sourceNode = nodes.find(n => n.id === edge.source);
                  const targetNode = nodes.find(n => n.id === edge.target);
                  if (!sourceNode || !targetNode) return null;
                  return (
                    <line 
                      key={`edge-${i}`} 
                      x1={sourceNode.x} 
                      y1={sourceNode.y} 
                      x2={targetNode.x} 
                      y2={targetNode.y} 
                      className={`${isDark ? 'stroke-gray-500' : 'stroke-gray-400'} transition-all`} 
                      strokeWidth="2" 
                    />
                  );
                })}
                
                {nodes.map(node => {
                  const isStart = node.id === startNode;
                  const isVisiting = node.id === animation.visiting;
                  const isVisited = animation.visited.has(node.id);
                  const isEdgeStart = node.id === edgeStartNode;

                  let nodeClasses = "transition-all duration-300 ";
                  if (isStart) nodeClasses += "stroke-green-400 stroke-4 ";
                  else nodeClasses += isDark ? "stroke-gray-400 stroke-2 " : "stroke-gray-600 stroke-2 ";

                  if (isVisiting) nodeClasses += "fill-yellow-500 animate-pulse";
                  else if (isVisited) nodeClasses += "fill-cyan-500";
                  else if (isEdgeStart) nodeClasses += "fill-yellow-400";
                  else nodeClasses += isDark ? "fill-gray-700" : "fill-gray-200";

                  let nodeCursor = 'pointer';
                  if (mode === 'none' && !animation.isActive) nodeCursor = 'grab';
                  if (viewState.isDragging && viewState.draggedNodeId === node.id) nodeCursor = 'grabbing';
                  
                  return (
                    <g 
                      key={`node-group-${node.id}`} 
                      transform={`translate(${node.x},${node.y})`} 
                      onMouseDown={(e) => handleMouseDownOnNode(e, node.id)} 
                      style={{ cursor: nodeCursor }}
                    >
                      <circle r="20" className={nodeClasses} />
                      <text 
                        textAnchor="middle" 
                        dy=".3em" 
                        className={`${isDark ? 'fill-white' : 'fill-gray-800'} font-bold text-sm select-none pointer-events-none`}
                      >
                        {getNodeLabel(node.id)}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
          
          {/* Algorithm Code Display */}
          <div className={`${isDark ? 'bg-gray-700/50' : 'bg-gray-100/50'} p-2 md:p-3 border-t ${isDark ? 'border-gray-600' : 'border-gray-300'}`}>
            <div className={`${isDark ? 'bg-gray-900' : 'bg-gray-50'} rounded-lg p-3 font-mono text-xs overflow-auto max-h-32`}>
              {animation.algorithm ? (
                <div>
                  <div className={`font-bold mb-2 ${isDark ? 'text-cyan-300' : 'text-blue-600'}`}>
                    {animation.algorithm} Algorithm Code:
                  </div>
                  {(animation.algorithm === 'BFS' ? [
                    'function BFS(graph, start):',
                    '  queue = [start]',
                    '  visited = new Set()',
                    '  while queue is not empty:',
                    '    current = queue.dequeue()',
                    '    if current not in visited:',
                    '      visited.add(current)',
                    '      for neighbor in graph[current]:',
                    '        if neighbor not in visited:',
                    '          queue.enqueue(neighbor)'
                  ] : [
                    'function DFS(graph, start):',
                    '  stack = [start]',
                    '  visited = new Set()',
                    '  while stack is not empty:',
                    '    current = stack.pop()',
                    '    if current not in visited:',
                    '      visited.add(current)',
                    '      for neighbor in graph[current]:',
                    '        if neighbor not in visited:',
                    '          stack.push(neighbor)'
                  ]).map((line, index) => (
                    <div
                      key={index}
                      className={`py-1 px-2 rounded transition-all duration-200 ${
                        currentCodeLine === index 
                          ? (isDark ? 'bg-yellow-600 text-black' : 'bg-yellow-200 text-black')
                          : (isDark ? 'text-gray-300' : 'text-gray-700')
                      }`}
                    >
                      <span className={`${isDark ? 'text-gray-500' : 'text-gray-400'} mr-2`}>
                        {(index + 1).toString().padStart(2, '0')}
                      </span>
                      {line}
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`${isDark ? 'text-gray-500' : 'text-gray-400'} text-center`}>
                  Run an algorithm to see the code
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Combined Data Structure, Code & Path Panel */}
        <div className={`w-full lg:w-1/4 xl:w-1/5 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl flex flex-col gap-2 md:gap-4 p-2 md:p-4 order-3`}>
          {/* Code Visualization */}
          <CodeVisualization 
            algorithm={animation.algorithm} 
            currentLine={currentCodeLine} 
          />
          
          {/* Data Structure */}
          <div className="flex-grow flex flex-col">
            <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
              Data Structure ({animation.algorithm || '...'})
            </h2>
            <div className={`flex-grow ${isDark ? 'bg-gray-900/50' : 'bg-gray-100'} rounded-lg p-4 flex ${animation.algorithm === 'DFS' ? 'flex-col-reverse items-center' : 'flex-row items-end'} justify-center min-h-24`}>
              {animation.dataStructure.length === 0 ? (
                <span className={`${isDark ? 'text-gray-500' : 'text-gray-400'} text-sm self-center`}>
                  Empty
                </span>
              ) : (
                <div className={`relative flex ${animation.algorithm === 'DFS' ? 'flex-col-reverse gap-1' : 'flex-row gap-2'} items-center`}>
                  {animation.dataStructure.map((nodeId, i) => (
                    <AnimatedCard
                      key={`${nodeId}-${i}`}
                      value={nodeId}
                      index={i}
                      algorithm={animation.algorithm}
                      label={getNodeLabel(nodeId)}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className={`text-center text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-2`}>
              {animation.algorithm === 'BFS' && "FRONT ← ... → BACK (Queue)"}
              {animation.algorithm === 'DFS' && "TOP ↑ (Stack)"}
            </div>
          </div>
          
          {/* Traversal Path */}
          <div className="flex-grow flex flex-col">
            <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
              Traversal Path
            </h2>
            <div className={`flex-grow ${isDark ? 'bg-gray-900/50' : 'bg-gray-100'} rounded-lg p-2 flex flex-wrap gap-1 md:gap-2 content-start min-h-16`}>
              {animation.path.length === 0 ? (
                <span className={`${isDark ? 'text-gray-500' : 'text-gray-400'} text-sm self-center mx-auto`}>
                  Empty
                </span>
              ) : (
                animation.path.map((nodeId, i) => (
                  <React.Fragment key={i}>
                    <div 
                      className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center font-bold rounded bg-cyan-600 text-white shadow-md text-xs md:text-sm transition-all duration-300 transform hover:scale-110"
                      style={{ animationDelay: `${i * 100}ms` }}
                    >
                      {getNodeLabel(nodeId)}
                    </div>
                    {i < animation.path.length - 1 && (
                      <div className={`self-center ${isDark ? 'text-gray-400' : 'text-gray-500'} text-xs md:text-sm`}>
                        →
                      </div>
                    )}
                  </React.Fragment>
                ))
              )}
            </div>
          </div>
          
          {/* Legend */}
          <div className="mt-auto">
            <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
              Legend
            </h2>
            <div className="space-y-1 md:space-y-2 text-xs md:text-sm">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} border-2 border-green-400`}></div>
                <span>Start Node</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full ${isDark ? 'bg-gray-700 border-gray-400' : 'bg-gray-200 border-gray-600'} border-2`}></div>
                <span>Unvisited</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full bg-yellow-500 border-2 ${isDark ? 'border-gray-400' : 'border-gray-600'}`}></div>
                <span>Visiting</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full bg-cyan-500 border-2 ${isDark ? 'border-gray-400' : 'border-gray-600'}`}></div>
                <span>Visited</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
