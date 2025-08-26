
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Referral } from '../types';
import { getReferrals as getReferralsService, addReferral as addReferralService, updateReferral as updateReferralService, deleteReferral as deleteReferralService } from '../services/referralService';

interface ReferralContextType {
    referrals: Referral[];
    loading: boolean;
    error: string | null;
    addReferral: (data: Omit<Referral, 'id' | 'creationDate'>) => Promise<void>;
    updateReferral: (data: Referral) => Promise<void>;
    deleteReferral: (id: string) => Promise<void>;
}

const ReferralContext = createContext<ReferralContextType | undefined>(undefined);

export const ReferralProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [referrals, setReferrals] = useState<Referral[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const fetchReferrals = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getReferralsService();
            setReferrals(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReferrals();
    }, [fetchReferrals]);

    const addReferral = async (data: Omit<Referral, 'id' | 'creationDate'>) => {
        await addReferralService(data);
        await fetchReferrals();
    };

    const updateReferral = async (data: Referral) => {
        await updateReferralService(data);
        await fetchReferrals();
    };
    
    const deleteReferral = async (id: string) => {
        await deleteReferralService(id);
        await fetchReferrals();
    };

    const value = { referrals, loading, error, addReferral, updateReferral, deleteReferral };

    return <ReferralContext.Provider value={value}>{children}</ReferralContext.Provider>;
};

export const useReferrals = () => {
    const context = useContext(ReferralContext);
    if (context === undefined) {
        throw new Error('useReferrals must be used within a ReferralProvider');
    }
    return context;
};
