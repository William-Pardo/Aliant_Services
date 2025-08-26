import React, { useState, useEffect, useRef } from 'react';
import { useAIAssistant } from '../context/AIAssistantContext';
import { XMarkIcon, PaperAirplaneIcon, SparklesIcon, UserCircleIcon, ChatBubbleOvalLeftEllipsisIcon } from './icons/Icons';

const SimpleMarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    const renderContent = () => {
        let processedText = text;
        // Handle bold text **text**
        processedText = processedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Handle list items * item
        const lines = processedText.split('\n');
        const listItems: string[] = [];
        let inList = false;

        const renderedLines = lines.map((line, index) => {
            if (line.trim().startsWith('* ')) {
                if (!inList) {
                    inList = true;
                    return `<ul class="list-disc list-inside space-y-1 my-2">${line.replace(/^\s*\*\s*/, '<li>')}`;
                }
                return line.replace(/^\s*\*\s*/, '<li>');
            } else {
                if (inList) {
                    inList = false;
                    return `</ul>${line}`;
                }
                return line;
            }
        });
        
        if(inList) {
             renderedLines.push('</ul>');
        }

        return renderedLines.join('<br />').replace(/<li><br \/>/g, '<li>').replace(/<\/ul><br \/>/g, '</ul>');
    };

    return <div dangerouslySetInnerHTML={{ __html: renderContent() }} />;
};


const AIAssistantModal: React.FC = () => {
  const { isOpen, closeAssistant, messages, isLoading, sendMessage } = useAIAssistant();
  const [prompt, setPrompt] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(prompt.trim()) {
          sendMessage(prompt);
          setPrompt('');
      }
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-end sm:items-center p-0 sm:p-4"
      aria-labelledby="ai-assistant-title"
      role="dialog"
      aria-modal="true"
      onClick={closeAssistant}
    >
      <div
        className="bg-aliant-grey-light dark:bg-aliant-blue rounded-t-lg sm:rounded-lg shadow-xl w-full max-w-2xl h-[90%] sm:h-auto sm:max-h-[80vh] flex flex-col border border-gray-200 dark:border-gray-700 animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-aliant-blue-dark flex-shrink-0">
          <div className="flex items-center gap-2">
            <SparklesIcon className="h-6 w-6 text-aliant-coral" />
            <h2 id="ai-assistant-title" className="text-xl font-semibold dark:text-white">Asistente IA Aliant</h2>
          </div>
          <button onClick={closeAssistant} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-full transition-colors">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-grow p-4 overflow-y-auto space-y-4">
            {messages.map((msg, index) => (
                <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                    {msg.role === 'model' && (
                        <div className="flex-shrink-0 h-8 w-8 bg-aliant-coral/10 dark:bg-aliant-coral/20 rounded-full flex items-center justify-center">
                           <ChatBubbleOvalLeftEllipsisIcon className="h-5 w-5 text-aliant-coral" />
                        </div>
                    )}
                     <div className={`max-w-md p-3 rounded-lg ${msg.role === 'user' ? 'bg-aliant-blue dark:bg-aliant-blue-dark text-white rounded-br-none' : 'bg-gray-200 dark:bg-aliant-blue-dark text-aliant-blue dark:text-gray-200 rounded-bl-none'}`}>
                        <div className="text-sm leading-relaxed prose dark:prose-invert prose-p:my-0 prose-ul:my-0 prose-li:my-0">
                           <SimpleMarkdownRenderer text={msg.content} />
                        </div>
                    </div>
                     {msg.role === 'user' && (
                        <div className="flex-shrink-0 h-8 w-8">
                           <UserCircleIcon className="h-full w-full text-aliant-grey dark:text-gray-400"/>
                        </div>
                    )}
                </div>
            ))}
             {isLoading && (
                <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 h-8 w-8 bg-aliant-coral/10 dark:bg-aliant-coral/20 rounded-full flex items-center justify-center">
                        <ChatBubbleOvalLeftEllipsisIcon className="h-5 w-5 text-aliant-coral" />
                    </div>
                    <div className="max-w-md p-3 rounded-lg bg-gray-200 dark:bg-aliant-blue-dark rounded-bl-none">
                        <div className="flex items-center justify-center gap-1.5">
                            <span className="h-2 w-2 bg-aliant-coral rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="h-2 w-2 bg-aliant-coral rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="h-2 w-2 bg-aliant-coral rounded-full animate-bounce"></span>
                        </div>
                    </div>
                </div>
            )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200 dark:border-aliant-blue-dark flex-shrink-0">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Pregúntame sobre Aliant..."
                    className="flex-grow block w-full rounded-full border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-aliant-coral sm:text-sm bg-white dark:bg-aliant-blue-dark text-aliant-blue dark:text-white"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !prompt.trim()}
                    className="bg-aliant-coral text-white p-3 rounded-full shadow-sm hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    aria-label="Enviar mensaje"
                >
                   <PaperAirplaneIcon className="h-5 w-5" />
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default AIAssistantModal;
