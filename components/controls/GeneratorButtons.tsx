import { useTheme } from '../../app/layout';

interface GeneratorButtonsProps {
  onGenerateRandomGraph: () => void;
  onGenerateRandomTree: () => void;
  disabled: boolean;
}

export const GeneratorButtons = ({ onGenerateRandomGraph, onGenerateRandomTree, disabled }: GeneratorButtonsProps) => {
  const { isDark } = useTheme();

  return (
    <div>
      <h2 className={`text-base md:text-lg font-semibold border-b ${isDark ? 'border-gray-600 text-cyan-300' : 'border-gray-300 text-blue-600'} pb-2 mb-3`}>
        Generate
      </h2>
      <div className="flex flex-col gap-1 md:gap-2">
        <button 
          onClick={onGenerateRandomGraph} 
          disabled={disabled}
          className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-1 md:py-2 px-2 md:px-4 rounded-lg transition-colors duration-200 text-sm md:text-base"
        >
          Random Graph
        </button>
        <button 
          onClick={onGenerateRandomTree} 
          disabled={disabled}
          className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-1 md:py-2 px-2 md:px-4 rounded-lg transition-colors duration-200 text-sm md:text-base"
        >
          Random Tree
        </button>
      </div>
    </div>
  );
};
