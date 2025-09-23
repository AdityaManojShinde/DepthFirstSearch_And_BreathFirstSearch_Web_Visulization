import { useState } from 'react';
import { useTheme } from '../../app/layout';
import { Icon } from '../ui/Icon';

interface CodeVisualizationProps {
  algorithm: 'BFS' | 'DFS' | null;
  currentLine: number;
}

const bfsCode = [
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
];

const dfsCode = [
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
];

export const CodeVisualization = ({ algorithm, currentLine }: CodeVisualizationProps) => {
  const { isDark } = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const code = algorithm === 'BFS' ? bfsCode : algorithm === 'DFS' ? dfsCode : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className={`text-base md:text-lg font-semibold ${isDark ? 'text-cyan-300' : 'text-blue-600'}`}>
          Algorithm Code ({algorithm || 'None'})
        </h2>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-1 rounded transition-colors ${
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-200'
          }`}
        >
          <Icon 
            path={isCollapsed 
              ? "M19.5 8.25l-7.5 7.5-7.5-7.5" 
              : "M4.5 15.75l7.5-7.5 7.5 7.5"
            } 
            className="w-5 h-5" 
          />
        </button>
      </div>
      
      {!isCollapsed && (
        <div className={`${isDark ? 'bg-gray-900' : 'bg-gray-50'} rounded-lg p-3 font-mono text-sm overflow-auto max-h-48 transition-all duration-300`}>
          {code.length === 0 ? (
            <div className={`${isDark ? 'text-gray-500' : 'text-gray-400'} text-center`}>
              Select an algorithm to view code
            </div>
          ) : (
            code.map((line, index) => (
              <div
                key={index}
                className={`py-1 px-2 rounded transition-all duration-200 ${
                  currentLine === index 
                    ? (isDark ? 'bg-yellow-600 text-black transform scale-105' : 'bg-yellow-200 text-black transform scale-105')
                    : (isDark ? 'text-gray-300' : 'text-gray-700')
                }`}
              >
                <span className={`${isDark ? 'text-gray-500' : 'text-gray-400'} mr-3`}>
                  {(index + 1).toString().padStart(2, '0')}
                </span>
                {line}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
