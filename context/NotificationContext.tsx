import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { Notification } from '../types';
import { getAllNotifications, markAllAsRead as markAllAsReadService } from '../services/notificationService';

interface NotificationContextType {
    notifications: Notification[];
    unreadCount: number;
    loading: boolean;
    markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = useCallback(async () => {
        // Don't set loading to true here to avoid full-screen loaders on refetch
        try {
            const data = await getAllNotifications();
            setNotifications(data);
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllAsRead = async () => {
        if (unreadCount === 0) return;
        
        // Optimistic UI update
        const previousNotifications = [...notifications];
        setNotifications(current => current.map(n => ({...n, read: true})));

        try {
            await markAllAsReadService();
            // Refetch to be sure we have the latest data from the server.
            await fetchNotifications();
        } catch (error) {
            console.error("Failed to mark notifications as read:", error);
            // Revert on error
            setNotifications(previousNotifications);
        }
    };

    const value = { notifications, unreadCount, loading, markAllAsRead };

    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};
