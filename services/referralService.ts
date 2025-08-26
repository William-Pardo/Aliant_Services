
import type { Referral } from '../types';
import { CommissionType } from '../types';

let mockReferrals: Referral[] = [
    {
        id: 'ref_1',
        name: 'Juan Referente',
        email: 'juan.ref@example.com',
        phone: '+1234567890',
        commissionType: CommissionType.Percentage,
        commissionValue: 10, // 10%
        linkedClientIds: ['client_1', 'client_2'],
        periodIsUnlimited: true,
        commissionStartDate: new Date('2023-01-01').toISOString(),
        creationDate: new Date('2023-01-01').toISOString(),
    },
    {
        id: 'ref_2',
        name: 'Maria Socia',
        email: 'maria.socia@example.com',
        phone: '+0987654321',
        commissionType: CommissionType.Fixed,
        commissionValue: 50, // $50
        linkedClientIds: ['client_3'],
        periodIsUnlimited: false,
        commissionStartDate: new Date('2024-01-01').toISOString(),
        commissionEndDate: new Date('2024-12-31').toISOString(),
        creationDate: new Date('2024-01-01').toISOString(),
    }
];

export const getReferrals = async (): Promise<Referral[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...mockReferrals]), 500));
};

export const getReferralById = async (id: string): Promise<Referral | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(mockReferrals.find(r => r.id === id)), 300));
};

export const addReferral = async (data: Omit<Referral, 'id' | 'creationDate'>): Promise<Referral> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const newReferral: Referral = {
                ...data,
                id: `ref_${Date.now()}`,
                creationDate: new Date().toISOString(),
            };
            mockReferrals.unshift(newReferral);
            resolve(newReferral);
        }, 500);
    });
};

export const updateReferral = async (data: Referral): Promise<Referral> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = mockReferrals.findIndex(r => r.id === data.id);
            if (index !== -1) {
                mockReferrals[index] = data;
                resolve(data);
            } else {
                reject(new Error("Referral not found"));
            }
        }, 500);
    });
};

export const deleteReferral = async (id: string): Promise<void> => {
    return new Promise(resolve => {
        setTimeout(() => {
            mockReferrals = mockReferrals.filter(r => r.id !== id);
            resolve();
        }, 500);
    });
};
