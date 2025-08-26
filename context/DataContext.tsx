
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Client } from '../types';
import { getClients, getAllClients, addClient as addClientService, updateClient as updateClientService } from '../services/clientService';

interface DataContextType {
  clients: Client[];
  allClients: Client[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  loadMoreClients: () => void;
  refetchClients: () => void;
  addClient: (clientData: Omit<Client, 'id' | 'creationDate'>) => Promise<void>;
  updateClient: (clientData: Client) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [allClients, setAllClients] = useState<Client[]>([]);
  const [lastVisible, setLastVisible] = useState<any>(null); // Mock 'document' for pagination
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInitialClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { clients: newClients, lastVisible: newLastVisible } = await getClients();
      setClients(newClients);
      setLastVisible(newLastVisible);
      setHasMore(newClients.length > 0);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);
  
  const fetchAllClients = useCallback(async () => {
    try {
      const all = await getAllClients();
      setAllClients(all);
    } catch(err: any) {
      console.error("Failed to fetch all clients:", err.message);
    }
  }, []);

  useEffect(() => {
    fetchInitialClients();
    fetchAllClients();
  }, [fetchInitialClients, fetchAllClients]);

  const loadMoreClients = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const { clients: newClients, lastVisible: newLastVisible } = await getClients(lastVisible);
      setClients(prev => [...prev, ...newClients]);
      setLastVisible(newLastVisible);
      setHasMore(newClients.length > 0);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  };

  const refetchClients = () => {
    setLastVisible(null);
    fetchInitialClients();
    fetchAllClients();
  };
  
  const addClient = async (clientData: Omit<Client, 'id' | 'creationDate'>) => {
    await addClientService(clientData);
    refetchClients();
  };

  const updateClient = async (clientData: Client) => {
    await updateClientService(clientData);
    refetchClients();
  }

  const value = {
    clients,
    allClients,
    loading,
    loadingMore,
    hasMore,
    error,
    loadMoreClients,
    refetchClients,
    addClient,
    updateClient,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
