import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { Chat } from '@google/genai';
import { getAIAssistantChat } from '../services/geminiService';

interface Message {
    role: 'user' | 'model';
    content: string;
}

interface AIAssistantContextType {
    isOpen: boolean;
    messages: Message[];
    isLoading: boolean;
    openAssistant: () => void;
    closeAssistant: () => void;
    sendMessage: (prompt: string) => Promise<void>;
}

const AIAssistantContext = createContext<AIAssistantContextType | undefined>(undefined);

const initialMessages: Message[] = [{
    role: 'model',
    content: '¡Hola! Soy tu asistente de IA para Aliant. Puedes preguntarme cualquier duda sobre el funcionamiento de la aplicación.',
}];

export const AIAssistantProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [isLoading, setIsLoading] = useState(false);
    const [chat, setChat] = useState<Chat | null>(null);

    const openAssistant = useCallback(() => {
        if (!chat) {
            setChat(getAIAssistantChat());
        }
        setIsOpen(true);
    }, [chat]);
    
    const closeAssistant = useCallback(() => setIsOpen(false), []);

    const sendMessage = useCallback(async (prompt: string) => {
        if (!prompt || isLoading || !chat) return;

        setIsLoading(true);
        const userMessage: Message = { role: 'user', content: prompt };
        setMessages(prev => [...prev, userMessage]);

        // Add a placeholder for the model's response
        const modelMessageIndex = messages.length + 1;
        setMessages(prev => [...prev, { role: 'model', content: '' }]);

        try {
            const result = await chat.sendMessageStream({ message: prompt });
            
            for await (const chunk of result) {
                const chunkText = chunk.text;
                setMessages(prev => prev.map((msg, index) => 
                    index === modelMessageIndex ? { ...msg, content: msg.content + chunkText } : msg
                ));
            }
        } catch (error) {
            console.error("Error sending message to AI Assistant:", error);
            const errorMessage = "Lo siento, ha ocurrido un error al procesar tu solicitud. Por favor, inténtalo de nuevo.";
            setMessages(prev => prev.map((msg, index) =>
                index === modelMessageIndex ? { ...msg, content: errorMessage } : msg
            ));
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, chat, messages.length]);

    const value = { isOpen, messages, isLoading, openAssistant, closeAssistant, sendMessage };

    return (
        <AIAssistantContext.Provider value={value}>
            {children}
        </AIAssistantContext.Provider>
    );
};

export const useAIAssistant = () => {
    const context = useContext(AIAssistantContext);
    if (context === undefined) {
        throw new Error('useAIAssistant must be used within an AIAssistantProvider');
    }
    return context;
};
