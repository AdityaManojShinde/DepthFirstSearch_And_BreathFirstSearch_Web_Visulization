import { useTheme } from '../../app/layout';
import { Icon } from '../ui/Icon';

interface ZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  zoomLevel: number;
}

export const ZoomControls = ({ onZoomIn, onZoomOut, onResetZoom, zoomLevel }: ZoomControlsProps) => {
  const { isDark } = useTheme();

  return (
    <div className="absolute top-4 right-4 flex flex-col gap-1">
      <button
        onClick={onZoomIn}
        className={`p-2 rounded-lg shadow-lg transition-colors ${
          isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white hover:bg-gray-100 text-gray-800'
        }`}
        title="Zoom In"
      >
        <Icon path="M12 5.75a.75.75 0 01.75.75v5.5h5.5a.75.75 0 010 1.5h-5.5v5.5a.75.75 0 01-1.5 0v-5.5h-5.5a.75.75 0 010-1.5h5.5v-5.5A.75.75 0 0112 5.75z" className="w-4 h-4" />
      </button>
      <button
        onClick={onZoomOut}
        className={`p-2 rounded-lg shadow-lg transition-colors ${
          isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white hover:bg-gray-100 text-gray-800'
        }`}
        title="Zoom Out"
      >
        <Icon path="M5.25 12a.75.75 0 01.75-.75h12a.75.75 0 010 1.5H6a.75.75 0 01-.75-.75z" className="w-4 h-4" />
      </button>
      <button
        onClick={onResetZoom}
        className={`p-2 rounded-lg shadow-lg transition-colors ${
          isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white hover:bg-gray-100 text-gray-800'
        }`}
        title="Reset Zoom"
      >
        <Icon path="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" className="w-4 h-4" />
      </button>
      <div className={`px-2 py-1 rounded text-xs ${isDark ? 'bg-gray-700 text-white' : 'bg-white text-gray-800'} shadow-lg`}>
        {Math.round(zoomLevel * 100)}%
      </div>
    </div>
  );
};
