
import { Client, ClientStatus } from '../types';

// MOCK DATABASE
let mockClients: Client[] = Array.from({ length: 25 }, (_, i) => ({
  id: `client_${i + 1}`,
  name: `Empresa ${String.fromCharCode(65 + i)}`,
  contactPerson: `Contacto ${i + 1}`,
  email: `contact${i + 1}@empresa${String.fromCharCode(65 + i).toLowerCase()}.com`,
  phone: `555-01${i.toString().padStart(2, '0')}`,
  status: [ClientStatus.Active, ClientStatus.Pending, ClientStatus.Inactive, ClientStatus.Overdue][i % 4],
  nextPaymentDate: new Date(Date.now() + (i - 10) * 24 * 60 * 60 * 1000).toISOString(),
  creationDate: new Date(Date.now() - (i * 5) * 24 * 60 * 60 * 1000).toISOString(),
}));

const PAGE_SIZE = 10;

// Mock getClients (paginated)
export const getClients = (lastVisible: number | null = null): Promise<{ clients: Client[]; lastVisible: number | null }> => {
  return new Promise(resolve => {
    setTimeout(() => {
      const start = lastVisible === null ? 0 : lastVisible;
      const end = start + PAGE_SIZE;
      const newClients = mockClients.slice(start, end);
      const newLastVisible = end < mockClients.length ? end : null;
      resolve({ clients: newClients, lastVisible: newLastVisible });
    }, 800);
  });
};

// Mock getAllClients
export const getAllClients = (): Promise<Client[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([...mockClients]);
    }, 500);
  });
};

// Mock getClientById
export const getClientById = (id: string): Promise<Client | undefined> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const client = mockClients.find(c => c.id === id);
            resolve(client);
        }, 300);
    });
}

// Mock addClient
export const addClient = (clientData: Omit<Client, 'id' | 'creationDate'>): Promise<Client> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const newClient: Client = {
                ...clientData,
                id: `client_${mockClients.length + 1}`,
                creationDate: new Date().toISOString(),
            };
            mockClients.unshift(newClient);
            resolve(newClient);
        }, 500);
    });
};

// Mock updateClient
export const updateClient = (clientData: Client): Promise<Client> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = mockClients.findIndex(c => c.id === clientData.id);
            if (index !== -1) {
                mockClients[index] = clientData;
                resolve(clientData);
            } else {
                reject(new Error("Client not found"));
            }
        }, 500);
    });
};
