
import type { Payout, Payment, Referral } from '../types';
import { CommissionType, PayoutStatus } from '../types';
import { getReferrals } from './referralService'; // Dependency

let mockPayouts: Payout[] = [
    {
        id: `payout_1`,
        referralId: 'ref_1',
        clientId: 'client_1',
        clientPaymentId: 'payment_1',
        clientPaymentAmount: 1500,
        clientPaymentDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        commissionAmount: 150, // 10% of 1500
        status: PayoutStatus.Paid,
        payoutDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: `payout_2`,
        referralId: 'ref_2',
        clientId: 'client_3',
        clientPaymentId: 'payment_3',
        clientPaymentAmount: 2500,
        clientPaymentDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        commissionAmount: 50, // Fixed $50
        status: PayoutStatus.Paid,
        payoutDate: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

export const getPayoutsByReferralId = async (referralId: string): Promise<Payout[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const payouts = mockPayouts
                .filter(p => p.referralId === referralId)
                .sort((a, b) => new Date(b.clientPaymentDate).getTime() - new Date(a.clientPaymentDate).getTime());
            resolve(payouts);
        }, 700);
    });
};

export const getAllPayouts = async (): Promise<Payout[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([...mockPayouts]);
        }, 500);
    });
};

export const updatePayoutStatus = async (payoutId: string, status: PayoutStatus): Promise<Payout> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            const index = mockPayouts.findIndex(p => p.id === payoutId);
            if (index !== -1) {
                const updatedPayout = { ...mockPayouts[index], status: status };
                mockPayouts[index] = updatedPayout;
                
                // If payment is approved, trigger payout generation for referrals
                if (status === PayoutStatus.Paid) {
                     mockPayouts[index].payoutDate = new Date().toISOString();
                }
                
                resolve(updatedPayout);
            } else {
                reject(new Error("Payout not found"));
            }
        }, 500);
    });
};

// This function will be called when a payment is approved
export const generatePayoutsForPayment = async (payment: Payment): Promise<void> => {
    const allReferrals = await getReferrals();
    const paymentDate = new Date(payment.date);
    
    for (const referral of allReferrals) {
        // Check if client is linked
        if (!referral.linkedClientIds.includes(payment.clientId)) {
            continue;
        }

        // Check if payment is within commission period
        const startDate = new Date(referral.commissionStartDate);
        if (paymentDate < startDate) {
            continue;
        }
        if (!referral.periodIsUnlimited && referral.commissionEndDate) {
            const endDate = new Date(referral.commissionEndDate);
            if (paymentDate > endDate) {
                continue;
            }
        }

        // Calculate commission
        let commissionAmount = 0;
        if (referral.commissionType === CommissionType.Percentage) {
            commissionAmount = payment.amount * (referral.commissionValue / 100);
        } else { // Fixed
            commissionAmount = referral.commissionValue;
        }

        // Create new payout if one doesn't already exist for this payment
        const existingPayout = mockPayouts.find(p => p.clientPaymentId === payment.id && p.referralId === referral.id);
        if (!existingPayout) {
             const newPayout: Payout = {
                id: `payout_${Date.now()}_${referral.id}`,
                referralId: referral.id,
                clientId: payment.clientId,
                clientPaymentId: payment.id,
                clientPaymentAmount: payment.amount,
                clientPaymentDate: payment.date,
                commissionAmount,
                status: PayoutStatus.Pending,
            };
            mockPayouts.unshift(newPayout);
            console.log("Generated new payout:", newPayout);
        }
    }
}
