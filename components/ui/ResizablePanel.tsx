import { useState, useRef, useCallback, useEffect } from 'react';
import { useTheme } from '../../app/layout';

interface ResizablePanelProps {
  children: React.ReactNode;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  className?: string;
}

export const ResizablePanel = ({ 
  children, 
  defaultWidth = 300, 
  minWidth = 200, 
  maxWidth = 500,
  className = '' 
}: ResizablePanelProps) => {
  const { isDark } = useTheme();
  const [width, setWidth] = useState(defaultWidth);
  const [isResizing, setIsResizing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !panelRef.current) return;
    
    const rect = panelRef.current.getBoundingClientRect();
    const newWidth = e.clientX - rect.left;
    setWidth(Math.max(minWidth, Math.min(maxWidth, newWidth)));
  }, [isResizing, minWidth, maxWidth]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  return (
    <div 
      ref={panelRef}
      className={`relative ${className}`}
      style={{ width: `${width}px` }}
    >
      {children}
      <div
        className={`absolute top-0 right-0 w-1 h-full cursor-col-resize ${
          isDark ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-300 hover:bg-gray-400'
        } transition-colors`}
        onMouseDown={handleMouseDown}
      />
    </div>
  );
};
