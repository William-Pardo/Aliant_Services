
import React from 'react';
import { useNotifications } from '../context/NotificationContext';
import Spinner from './Spinner';
import { BellSnoozeIcon } from './icons/Icons';
import { Link } from 'react-router-dom';

const NotificationPanel: React.FC<{onClose: () => void}> = ({ onClose }) => {
    const { notifications, loading } = useNotifications();

    const timeSince = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return `hace ${Math.floor(interval)} años`;
        interval = seconds / 2592000;
        if (interval > 1) return `hace ${Math.floor(interval)} meses`;
        interval = seconds / 86400;
        if (interval > 1) return `hace ${Math.floor(interval)} días`;
        interval = seconds / 3600;
        if (interval > 1) return `hace ${Math.floor(interval)} horas`;
        interval = seconds / 60;
        if (interval > 1) return `hace ${Math.floor(interval)} minutos`;
        return `hace ${Math.floor(seconds)} segundos`;
    }

    return (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-xl z-20 origin-top-right border border-gray-200 dark:border-gray-700 animate-scaleInTopRight">
            <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark">
                <h3 className="font-semibold text-lg text-aliant-blue dark:text-white">Notificaciones</h3>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
                {loading ? (
                    <div className="p-8 flex justify-center"><Spinner /></div>
                ) : notifications.length === 0 ? (
                    <div className="p-8 text-center">
                        <BellSnoozeIcon className="h-12 w-12 mx-auto text-gray-400" />
                        <p className="mt-4 font-semibold text-aliant-blue dark:text-white">Todo al día</p>
                        <p className="text-sm text-aliant-grey dark:text-gray-400">No tienes notificaciones nuevas.</p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                        {notifications.map(notif => (
                            <li key={notif.id}>
                                <Link 
                                    to={`/client/${notif.clientId}#notifications`} 
                                    onClick={onClose}
                                    className={`block p-4 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark transition-colors relative`}
                                >
                                    {!notif.read && (
                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 h-2 w-2 bg-aliant-coral rounded-full"></span>
                                    )}
                                    <div className="flex justify-between items-baseline ml-4">
                                        <p className="font-semibold text-sm text-aliant-blue dark:text-gray-200">{notif.type}</p>
                                        <p className="text-xs text-aliant-grey dark:text-gray-400 whitespace-nowrap">{timeSince(notif.date)}</p>
                                    </div>
                                    <p className="mt-1 text-sm text-aliant-grey dark:text-gray-300 line-clamp-2 ml-4">{notif.content}</p>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default NotificationPanel;
