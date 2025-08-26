
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { User } from '../types';
import { getUsers as getUsersService, addUser as addUserService } from '../services/userService';
import { useAuth } from './AuthContext';

interface UserContextType {
    users: User[];
    loading: boolean;
    error: string | null;
    addUser: (email: string) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();
    
    const fetchUsers = useCallback(async () => {
        if (user?.role !== 'admin') {
            setLoading(false);
            setUsers([]);
            return;
        };
        
        setLoading(true);
        setError(null);
        try {
            const data = await getUsersService();
            setUsers(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [user?.role]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const addUser = async (email: string) => {
        await addUserService({ email, role: 'consultant' });
        await fetchUsers();
    };

    const value = { users, loading, error, addUser };

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUsers = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUsers must be used within a UserProvider');
    }
    return context;
};
