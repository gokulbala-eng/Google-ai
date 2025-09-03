
import React, { useEffect } from 'react';
import { APP_TSX_CODE } from '../constants/sourceCode';
import { Icon } from './icons';

interface CodeViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

// Basic syntax highlighting
const highlightedCode = APP_TSX_CODE
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/(import|export|from|const|let|var|function|return|if|else|async|await|new|try|catch|finally|for|of)/g, '<span class="text-purple-400">$1</span>')
  .replace(/(\'|\`)(.*?)\1/g, '<span class="text-green-400">$1$2$1</span>')
  .replace(/(\(|\)|\{|\}|\[|\])/g, '<span class="text-yellow-400">$1</span>')
  .replace(/(\s=\s)/g, '<span class="text-cyan-400">$1</span>')
  .replace(/(&lt;\/?)([A-Z]\w*)/g, '$1<span class="text-red-400">$2</span>') // Component tags
  .replace(/(\w+)=/g, '<span class="text-blue-400">$1</span>=') // Props
  .replace(/\/\/(.*)/g, '<span class="text-gray-500">//$1</span>'); // Comments

export const CodeViewer: React.FC<CodeViewerProps> = ({ isOpen, onClose }) => {
  
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
       if (event.key === 'Escape') {
        onClose();
       }
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 border border-gray-700 rounded-lg shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex justify-between items-center p-4 border-b border-gray-700 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-200">Source Code: App.tsx</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <Icon name="close" className="w-6 h-6" />
          </button>
        </header>
        <div className="p-4 overflow-auto flex-1">
          <pre className="text-sm">
            <code dangerouslySetInnerHTML={{ __html: highlightedCode }} />
          </pre>
        </div>
      </div>
    </div>
  );
};
