import { useEffect, useState } from 'react';

interface AnimatedCardProps {
  value: number;
  index: number;
  algorithm: 'BFS' | 'DFS' | null;
  isNew?: boolean;
  label?: string;
}

export const AnimatedCard = ({ value, index, algorithm, isNew = false, label }: AnimatedCardProps) => {
  const [isVisible, setIsVisible] = useState(!isNew);

  useEffect(() => {
    if (isNew) {
      const timer = setTimeout(() => setIsVisible(true), 50);
      return () => clearTimeout(timer);
    }
  }, [isNew]);

  const getCardStyle = () => {
    const baseStyle = `w-12 h-12 md:w-14 md:h-14 flex items-center justify-center font-bold rounded-lg text-white shadow-lg transition-all duration-500 transform`;
    const colorStyle = algorithm === 'BFS' ? 'bg-blue-500' : 'bg-purple-500';
    const animationStyle = isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-4 opacity-0 scale-95';
    
    return `${baseStyle} ${colorStyle} ${animationStyle}`;
  };

  const getPosition = () => {
    if (algorithm === 'DFS') {
      // Stack: items stack from bottom to top
      return { transform: `translateY(${-index * 4}px)`, zIndex: index };
    } else {
      // Queue: items line up horizontally
      return { transform: `translateX(${index * 4}px)`, zIndex: 0 };
    }
  };

  return (
    <div 
      className={getCardStyle()}
      style={{
        ...getPosition(),
        transitionDelay: isNew ? `${index * 100}ms` : '0ms'
      }}
    >
      <span className="text-sm md:text-base">{label || value}</span>
    </div>
  );
};
