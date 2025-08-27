
import type { Contract } from '../types';
import { ContractStatus } from '../types';

let mockContracts: Contract[] = [
    {
        id: 'contract_1',
        clientId: 'client_1',
        creationDate: new Date('2024-07-15T10:00:00Z').toISOString(),
        sentDate: new Date('2024-07-15T12:00:00Z').toISOString(),
        signedDate: new Date('2024-07-16T11:00:00Z').toISOString(),
        status: ContractStatus.Signed,
        serviceType: 'Desarrollo Web',
        price: 35000,
        content: 'Contrato de Desarrollo Web para Empresa A... (contenido completo aquí)',
        signedByName: 'Contacto 1',
        signatureDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', // Placeholder
        shareableId: 'share_123456789_abc'
    },
    {
        id: 'contract_2',
        clientId: 'client_2',
        creationDate: new Date('2024-08-01T14:30:00Z').toISOString(),
        status: ContractStatus.Draft,
        serviceType: 'Manejo de Redes Sociales',
        price: 15000,
        content: 'Contrato de Manejo de Redes Sociales para Empresa B... (contenido completo aquí)'
    }
];

export const getContractsByClientId = async (clientId: string): Promise<Contract[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const contracts = mockContracts
                .filter(c => c.clientId === clientId)
                .sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
            resolve(contracts);
        }, 500);
    });
};

export const addContract = async (data: Omit<Contract, 'id' | 'creationDate' | 'status'>): Promise<Contract> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const newContract: Contract = {
                ...data,
                id: `contract_${Date.now()}`,
                creationDate: new Date().toISOString(),
                status: ContractStatus.Draft,
            };
            mockContracts.unshift(newContract);
            resolve(newContract);
        }, 500);
    });
};

export const updateContract = async (contractData: Contract): Promise<Contract> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = mockContracts.findIndex(c => c.id === contractData.id);
            if (index !== -1) {
                const originalContract = mockContracts[index];
                const isBecomingSent = contractData.status === ContractStatus.Sent && originalContract.status !== ContractStatus.Sent;

                mockContracts[index] = { ...mockContracts[index], ...contractData };

                if (isBecomingSent) {
                    mockContracts[index].sentDate = new Date().toISOString();
                    mockContracts[index].shareableId = `share_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                }
                
                resolve(mockContracts[index]);
            } else {
                reject(new Error("Contrato no encontrado."));
            }
        }, 500);
    });
};

export const deleteContract = async (contractId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = mockContracts.findIndex(c => c.id === contractId);
            if (index !== -1) {
                mockContracts.splice(index, 1);
                resolve();
            } else {
                reject(new Error("Contrato no encontrado."));
            }
        }, 500);
    });
};

export const getContractByShareableId = async (shareableId: string): Promise<Contract | undefined> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const contract = mockContracts.find(c => c.shareableId === shareableId);
            resolve(contract);
        }, 500);
    });
};
