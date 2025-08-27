import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { SunIcon, MoonIcon, ComputerDesktopIcon } from './icons/Icons';

const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const themes = [
    { name: 'light', icon: <SunIcon className="h-5 w-5" /> },
    { name: 'dark', icon: <MoonIcon className="h-5 w-5" /> },
    { name: 'system', icon: <ComputerDesktopIcon className="h-5 w-5" /> },
  ];

  return (
    <div className="flex items-center space-x-1 bg-gray-200 dark:bg-aliant-blue-dark rounded-full p-1 mr-4">
      {themes.map((t) => (
        <button
          key={t.name}
          onClick={() => setTheme(t.name as 'light' | 'dark' | 'system')}
          className={`p-1.5 rounded-full transition-colors duration-200 ${
            theme === t.name
              ? 'bg-white dark:bg-aliant-blue text-aliant-coral'
              : 'text-aliant-grey dark:text-gray-400 hover:text-aliant-blue dark:hover:text-gray-200'
          }`}
          aria-label={`Switch to ${t.name} theme`}
        >
          {t.icon}
        </button>
      ))}
    </div>
  );
};

export default ThemeSwitcher;
