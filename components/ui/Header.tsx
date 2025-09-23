import { useTheme } from '../../app/layout';
import { Icon } from './Icon';

export const Header = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className={`${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg p-3 flex justify-between items-center`}>
      <h1 className={`text-xl md:text-2xl font-bold ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}>
        Graph Traversal Visualizer
      </h1>
      <div className="flex items-center space-x-2">
        <button
          onClick={toggleTheme}
          className={`p-2 rounded-lg transition-colors ${
            isDark ? 'bg-gray-700 hover:bg-gray-600 text-yellow-400' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
          }`}
        >
          <Icon 
            path={isDark 
              ? "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" 
              : "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
            } 
            className="w-5 h-5" 
          />
        </button>
        <span className="text-sm hidden sm:inline">DSA Visualizer</span>
      </div>
    </header>
  );
};
