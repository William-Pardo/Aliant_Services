import React, { useState, useEffect, useCallback } from 'react';
import type { Client, Notification } from '../../types';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { generateNotificationContent } from '../../services/geminiService';
import { getNotificationsByClientId, sendNotification as sendNotificationService } from '../../services/notificationService';
import { PaperAirplaneIcon, SparklesIcon, PlusIcon, BellSnoozeIcon } from '../../components/icons/Icons';
import { useToast } from '../../context/ToastContext';

const NotificationModalContent: React.FC<{ client: Client; onSent: () => void; onClose: () => void; }> = ({ client, onSent, onClose }) => {
    const [type, setType] = useState('Recordatorio de Pago');
    const [content, setContent] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState('');
    const { addToast } = useToast();

    const handleGenerate = async () => {
        setIsGenerating(true);
        setError('');
        try {
            const generatedContent = await generateNotificationContent(client, type);
            setContent(generatedContent);
            addToast('Contenido generado con IA.', 'info');
        } catch (err: any) {
            const errorMessage = err.message || 'Error al generar contenido.';
            setError(errorMessage);
            addToast(errorMessage, 'error');
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleSend = async () => {
        if (!content.trim()) {
            const validationMessage = 'El contenido no puede estar vacío.';
            setError(validationMessage);
            addToast(validationMessage, 'warning');
            return;
        }
        setIsSending(true);
        setError('');
        try {
            await sendNotificationService(client.id, type, content);
            addToast('Notificación enviada correctamente.', 'success');
            onSent();
            onClose();
        } catch (err: any) {
            const errorMessage = err.message || 'Error al enviar la notificación.';
            setError(errorMessage);
            addToast(errorMessage, 'error');
        } finally {
            setIsSending(false);
        }
    }

    return (
        <div className="space-y-4">
            <div>
                <label htmlFor="notificationType" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Tipo de Notificación</label>
                <select id="notificationType" value={type} onChange={(e) => setType(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-aliant-coral sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white transition-colors duration-200">
                    <option>Recordatorio de Pago</option>
                    <option>Confirmación de Pago</option>
                    <option>Actualización de Proyecto</option>
                    <option>Información Importante</option>
                </select>
            </div>
            <div>
                <label htmlFor="notificationContent" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Contenido</label>
                <textarea id="notificationContent" rows={8} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Escriba el mensaje o genere uno con IA." className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-aliant-coral sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white placeholder-aliant-grey dark:placeholder-gray-400 transition-colors duration-200" />
            </div>
            {error && <p className="text-aliant-coral text-sm">{error}</p>}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <button onClick={handleGenerate} disabled={isGenerating} className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-aliant-turquoise hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-aliant-turquoise disabled:opacity-50 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
                    {isGenerating ? <Spinner size="sm" /> : <SparklesIcon className="h-5 w-5" />}
                    Generar con IA
                </button>
                 <button onClick={handleSend} disabled={isSending || !content.trim()} className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-aliant-coral hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-aliant-coral disabled:opacity-50 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
                    {isSending ? <Spinner size="sm" /> : <PaperAirplaneIcon className="h-5 w-5" />}
                    Enviar Notificación
                </button>
            </div>
        </div>
    );
};

const NotificationsTab: React.FC<{ client: Client }> = ({ client }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
      setLoading(true);
      const data = await getNotificationsByClientId(client.id);
      setNotifications(data);
      setLoading(false);
  }, [client.id]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);
  
  return (
    <div className="bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
      <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark flex justify-between items-center">
        <h3 className="text-xl font-semibold">Historial de Notificaciones</h3>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
             <PlusIcon className="h-5 w-5 mr-2" />
             Enviar Notificación
        </button>
      </div>

        {loading ? <div className="p-8 flex justify-center"><Spinner /></div> : 
        notifications.length === 0 ? (
            <EmptyState
                icon={<BellSnoozeIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                title="Sin notificaciones"
                message="Aún no se han enviado notificaciones a este cliente. Envía la primera para mantenerlo informado."
                action={
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center mx-auto bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]">
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Enviar Notificación
                    </button>
                }
            />
        ) : (
            <div className="p-4">
                <ul className="space-y-4">
                    {notifications.map(notif => (
                        <li key={notif.id} className="p-4 bg-gray-50 dark:bg-aliant-blue-dark rounded-lg transition-transform duration-200 hover:scale-[1.01]">
                            <div className="flex justify-between items-baseline">
                                <p className="font-semibold text-aliant-blue dark:text-gray-200">{notif.type}</p>
                                <p className="text-xs text-aliant-grey dark:text-gray-400">{new Date(notif.date).toLocaleString()}</p>
                            </div>
                            <p className="mt-2 text-sm text-aliant-grey dark:text-gray-300 whitespace-pre-wrap">{notif.content}</p>
                        </li>
                    ))}
                </ul>
            </div>
        )
        }
        
      <Modal title="Enviar Notificación" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <NotificationModalContent client={client} onSent={fetchNotifications} onClose={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default NotificationsTab;
