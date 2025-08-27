

import { Notification } from '../types';

let mockNotifications: Notification[] = [
    { id: 'notif_1', clientId: 'client_1', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), type: 'Recordatorio de Pago', content: 'Este es un recordatorio de que su pago está programado para la próxima semana.', read: false },
    { id: 'notif_2', clientId: 'client_2', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), type: 'Actualización de Proyecto', content: 'Hemos completado la fase inicial de su proyecto. Puede revisar el progreso en el portal.', read: false },
    { id: 'notif_3', clientId: 'client_3', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), type: 'Información Importante', content: 'Se ha actualizado nuestra política de privacidad. Por favor, revísela en su panel.', read: true },
];

export const getNotificationsByClientId = async (clientId: string): Promise<Notification[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(mockNotifications.filter(n => n.clientId === clientId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        }, 500);
    });
};

export const getAllNotifications = async (): Promise<Notification[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([...mockNotifications].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        }, 500);
    });
};

export const markAllAsRead = async (): Promise<void> => {
    return new Promise(resolve => {
        setTimeout(() => {
            mockNotifications.forEach(n => { n.read = true; });
            resolve();
        }, 200);
    });
};


export const sendNotification = async (clientId: string, type: string, content: string): Promise<Notification> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const newNotification: Notification = {
                id: `notif_${Date.now()}`,
                clientId,
                date: new Date().toISOString(),
                type,
                content,
                read: false,
            };
            mockNotifications.unshift(newNotification);
            resolve(newNotification);
        }, 800);
    });
};
