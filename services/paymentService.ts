

import { Payment, PaymentStatus } from '../types';
import { generatePayoutsForPayment } from './payoutService';

// MOCK DATABASE
let mockPayments: Payment[] = [
    { id: 'payment_1', clientId: 'client_1', amount: 1500, date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), status: PaymentStatus.Approved, fileName: 'factura_enero.pdf' },
    { id: 'payment_2', clientId: 'client_1', amount: 1500, date: new Date().toISOString(), status: PaymentStatus.Pending, fileName: 'factura_febrero.pdf' },
    { id: 'payment_3', clientId: 'client_2', amount: 2500, date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), status: PaymentStatus.Approved, fileName: 'setup_fee.pdf' },
    { id: 'payment_4', clientId: 'client_3', amount: 800, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), status: PaymentStatus.Rejected, fileName: 'pago_fallido.jpg' },
    { id: 'payment_5', clientId: 'client_4', amount: 1200, date: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000).toISOString(), status: PaymentStatus.Approved, fileName: 'factura_diciembre.pdf' },
    { id: 'payment_6', clientId: 'client_5', amount: 3000, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), status: PaymentStatus.Approved, fileName: 'pago_adelantado.pdf' },

];

export const getPaymentsByClientId = async (clientId: string): Promise<Payment[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const payments = mockPayments
                .filter(p => p.clientId === clientId)
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            resolve(payments);
        }, 700);
    });
};

export const getAllPayments = async (): Promise<Payment[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([...mockPayments]);
        }, 500);
    });
};

export const uploadProof = async (clientId: string, amount: number, file: File): Promise<Payment> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const newPayment: Payment = {
                id: `payment_${Date.now()}`,
                clientId,
                amount,
                date: new Date().toISOString(),
                status: PaymentStatus.Pending,
                fileName: file.name,
                proofUrl: `mock/path/to/${file.name}` // In a real app, this would be the URL from Firebase Storage
            };
            mockPayments.unshift(newPayment);
            resolve(newPayment);
        }, 1000);
    });
};

export const updatePaymentStatus = async (paymentId: string, status: PaymentStatus): Promise<Payment> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            const index = mockPayments.findIndex(p => p.id === paymentId);
            if (index !== -1) {
                const updatedPayment = { ...mockPayments[index], status: status };
                mockPayments[index] = updatedPayment;
                
                // If payment is approved, trigger payout generation for referrals
                if (status === PaymentStatus.Approved) {
                    await generatePayoutsForPayment(updatedPayment);
                }
                
                resolve(updatedPayment);
            } else {
                reject(new Error("Payment not found"));
            }
        }, 500);
    });
};
