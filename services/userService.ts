
import type { User } from '../types';

// MOCK DATABASE
const mockUsers: User[] = [
    { uid: 'mock-user-uid-admin', email: 'admin@example.com', displayName: 'Admin User', role: 'admin' },
    { uid: 'mock-user-uid-consultant', email: 'consultant@example.com', displayName: 'Consultant User', role: 'consultant' },
    { uid: 'user_3', email: 'juan.perez@example.com', displayName: 'Juan Pérez', role: 'consultant' },
    { uid: 'user_4', email: 'ana.gomez@example.com', displayName: 'Ana Gómez', role: 'consultant' },
];

export const getUsers = async (): Promise<User[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([...mockUsers]);
        }, 500);
    });
};

export const addUser = async (userData: { email: string; role: 'consultant' }): Promise<User> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const newUser: User = {
                uid: `user_${Date.now()}`,
                email: userData.email,
                displayName: userData.email.split('@')[0], // Simple display name from email
                role: userData.role,
            };
            mockUsers.unshift(newUser);
            resolve(newUser);
        }, 500);
    });
};
