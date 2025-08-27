import React, { useState } from 'react';
import type { Referral } from '../../types';
import { PaperAirplaneIcon, WhatsappIcon } from '../../components/icons/Icons';
import Spinner from '../../components/Spinner';

const ReferralNotificationsTab: React.FC<{ referral: Referral }> = ({ referral }) => {
    const [message, setMessage] = useState(`Hola ${referral.name}, te escribimos para informarte sobre tus comisiones.`);
    const [sendingType, setSendingType] = useState<'email' | 'whatsapp' | null>(null);
    const [feedback, setFeedback] = useState('');

    const handleSend = (type: 'email' | 'whatsapp') => {
        setSendingType(type);
        setFeedback('');

        // Simulate API call
        console.log(`Simulating sending ${type} to ${type === 'email' ? referral.email : referral.phone} with message: "${message}"`);
        setTimeout(() => {
            setFeedback(`Notificación de ${type} enviada (simulado).`);
            setSendingType(null);
            setTimeout(() => setFeedback(''), 3000);
        }, 1500);
    };

    return (
        <div className="bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md max-w-3xl mx-auto border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
            <h3 className="text-xl font-semibold dark:text-white mb-4">Enviar Notificación al Referido</h3>
            
            <div>
                <label htmlFor="notification_message" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">
                    Mensaje
                </label>
                <textarea
                    id="notification_message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-aliant-coral sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white placeholder-aliant-grey"
                    placeholder="Escribe un mensaje para el referido..."
                />
            </div>

            <div className="mt-4 flex flex-col sm:flex-row gap-4">
                <button
                    onClick={() => handleSend('email')}
                    disabled={!!sendingType}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-aliant-blue hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-aliant-blue disabled:opacity-50 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100"
                >
                    {sendingType === 'email' ? <Spinner size="sm" /> : <PaperAirplaneIcon className="h-5 w-5" />}
                    Enviar por Email
                </button>
                <button
                    onClick={() => handleSend('whatsapp')}
                    disabled={!!sendingType}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100"
                >
                    {sendingType === 'whatsapp' ? <Spinner size="sm" /> : <WhatsappIcon className="h-5 w-5" />}
                     Enviar por WhatsApp
                </button>
            </div>
            
            {feedback && (
                <p className="mt-4 text-center text-sm text-aliant-turquoise">{feedback}</p>
            )}
        </div>
    );
};

export default ReferralNotificationsTab;
