import React from 'react';
import { useAIAssistant } from '../context/AIAssistantContext';
import { SparklesIcon } from './icons/Icons';

const AIAssistantButton: React.FC = () => {
  const { openAssistant } = useAIAssistant();

  return (
    <button
      onClick={openAssistant}
      className="fixed bottom-6 right-6 bg-aliant-coral text-white p-4 rounded-full shadow-lg hover:bg-opacity-90 transition-all duration-300 ease-in-out hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-aliant-coral dark:focus:ring-offset-aliant-blue z-30"
      aria-label="Abrir Asistente IA"
    >
      <SparklesIcon className="h-7 w-7" />
    </button>
  );
};

export default AIAssistantButton;
