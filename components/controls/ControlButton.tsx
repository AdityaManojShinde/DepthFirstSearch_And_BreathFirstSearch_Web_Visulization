import { useTheme } from '../../app/layout';
import { Icon } from '../ui/Icon';

interface ControlButtonProps {
  icon: 'add' | 'edge' | 'start' | 'reset';
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}

const icons = {
  add: "M12 5.75a.75.75 0 01.75.75v5.5h5.5a.75.75 0 010 1.5h-5.5v5.5a.75.75 0 01-1.5 0v-5.5h-5.5a.75.75 0 010-1.5h5.5v-5.5A.75.75 0 0112 5.75z",
  edge: "M12.97 3.97a.75.75 0 011.06 0l7.5 7.5a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 11-1.06-1.06l6.22-6.22H3a.75.75 0 010-1.5h16.19l-6.22-6.22a.75.75 0 010-1.06z",
  start: "M9.653 16.915l-.005-.003-.019-.01a2.759 2.759 0 01-2.262-2.916l.345-3.5a.75.75 0 011.478.145l-.345 3.5a1.259 1.259 0 001.028 1.328.75.75 0 01.252 1.451zM13 3a.75.75 0 01.75.75v2.518a9.5 9.5 0 016.134 7.234.75.75 0 01-1.482.234A8 8 0 0013.75 6.482V4.5a.75.75 0 01-1.5 0v1.982a8.001 8.001 0 00-4.992 11.668.75.75 0 11-1.254.836A9.501 9.501 0 0112.25 6.482V3.75A.75.75 0 0113 3z",
  reset: "M10.44 2.05a.75.75 0 011.12 0l3.25 3.25a.75.75 0 01-1.06 1.06L12 4.56V10.5a.75.75 0 01-1.5 0V4.56l-1.75 1.75a.75.75 0 11-1.06-1.06l3.25-3.25zM12 21a8.25 8.25 0 100-16.5 8.25 8.25 0 000 16.5zm0 1.5a9.75 9.75 0 100-19.5 9.75 9.75 0 000 19.5z"
};

export const ControlButton = ({ icon, label, onClick, disabled, active }: ControlButtonProps) => {
  const { isDark } = useTheme();
  
  return (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      className={`p-1 md:p-2 flex flex-col items-center justify-center rounded-lg transition-colors duration-200 text-xs font-medium ${
        active 
          ? (isDark ? 'bg-cyan-500 text-white' : 'bg-blue-500 text-white')
          : (isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')
      } disabled:bg-gray-600 disabled:cursor-not-allowed`}
    >
      <Icon path={icons[icon]} className="w-4 h-4 md:w-5 md:h-5 mb-1" />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
};
