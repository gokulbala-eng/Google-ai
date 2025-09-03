
import React from 'react';
import { Icon } from './icons';

interface HeaderProps {
  onToggleCodeViewer: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleCodeViewer }) => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 flex justify-between items-center sticky top-0 z-10">
      <div className="flex items-center space-x-3">
        <Icon name="bot" className="w-8 h-8 text-cyan-400"/>
        <h1 className="text-xl font-bold text-gray-200">Gemini AI Chatbot</h1>
      </div>
      <button
        onClick={onToggleCodeViewer}
        className="flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 text-gray-300 font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
        aria-label="View source code"
      >
        <Icon name="code" className="w-5 h-5" />
        <span>View Code</span>
      </button>
    </header>
  );
};
