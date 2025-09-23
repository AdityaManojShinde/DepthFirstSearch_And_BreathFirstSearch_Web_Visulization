import React from 'react';
import { useTheme } from '../../app/layout';
import { AnimatedCard } from './AnimatedCard';

interface DataStructurePanelProps {
  algorithm: 'BFS' | 'DFS' | null;
  dataStructure: number[];
  path: number[];
}

export const DataStructurePanel = ({ algorithm, dataStructure, path }: DataStructurePanelProps) => {
  const { isDark } = useTheme();

  return (
    <div className={`w-full xl:w-1/5 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl flex flex-col gap-2 md:gap-4 p-2 md:p-4 order-4`}>
      <div className="flex-grow flex flex-col">
        <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
          Data Structure ({algorithm || '...'})
        </h2>
        <div className={`flex-grow ${isDark ? 'bg-gray-900/50' : 'bg-gray-100'} rounded-lg p-4 flex ${algorithm === 'DFS' ? 'flex-col-reverse items-center' : 'flex-row items-end'} justify-center min-h-32`}>
          {dataStructure.length === 0 ? (
            <span className={`${isDark ? 'text-gray-500' : 'text-gray-400'} text-sm self-center`}>
              Empty
            </span>
          ) : (
            <div className={`relative flex ${algorithm === 'DFS' ? 'flex-col-reverse gap-1' : 'flex-row gap-2'} items-center`}>
              {dataStructure.map((nodeId, i) => (
                <AnimatedCard
                  key={`${nodeId}-${i}`}
                  value={nodeId}
                  index={i}
                  algorithm={algorithm}
                />
              ))}
            </div>
          )}
        </div>
        <div className={`text-center text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-2`}>
          {algorithm === 'BFS' && "FRONT ← ... → BACK (Queue)"}
          {algorithm === 'DFS' && "TOP ↑ (Stack)"}
        </div>
      </div>
      
      <div className="flex-grow flex flex-col">
        <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
          Traversal Path
        </h2>
        <div className={`flex-grow ${isDark ? 'bg-gray-900/50' : 'bg-gray-100'} rounded-lg p-2 flex flex-wrap gap-1 md:gap-2 content-start min-h-20`}>
          {path.length === 0 ? (
            <span className={`${isDark ? 'text-gray-500' : 'text-gray-400'} text-sm self-center mx-auto`}>
              Empty
            </span>
          ) : (
            path.map((nodeId, i) => (
              <React.Fragment key={i}>
                <div 
                  className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center font-bold rounded bg-cyan-600 text-white shadow-md text-xs md:text-sm transition-all duration-300 transform hover:scale-110"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  {nodeId}
                </div>
                {i < path.length - 1 && (
                  <div className={`self-center ${isDark ? 'text-gray-400' : 'text-gray-500'} text-xs md:text-sm`}>
                    →
                  </div>
                )}
              </React.Fragment>
            ))
          )}
        </div>
      </div>
      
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
  );
};
