import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { Referral, Payout } from '../../types';
import { PayoutStatus } from '../../types';
import { getPayoutsByReferralId, updatePayoutStatus } from '../../services/payoutService';
import { useData } from '../../context/DataContext';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { CheckCircleIcon, ReceiptPercentIcon } from '../../components/icons/Icons';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

const payoutStatusColors: { [key in PayoutStatus]: string } = {
  [PayoutStatus.Paid]: 'bg-aliant-turquoise/20 text-aliant-turquoise dark:bg-aliant-turquoise/30 dark:text-white',
  [PayoutStatus.Pending]: 'bg-orange-400/20 text-orange-500 dark:bg-orange-400/30 dark:text-white',
};

const PayoutsTab: React.FC<{ referral: Referral }> = ({ referral }) => {
    const [payouts, setPayouts] = useState<Payout[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const { allClients } = useData();
    const { addToast } = useToast();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const fetchPayouts = useCallback(async () => {
        setLoading(true);
        const data = await getPayoutsByReferralId(referral.id);
        setPayouts(data);
        setLoading(false);
    }, [referral.id]);

    useEffect(() => {
        fetchPayouts();
    }, [fetchPayouts]);

    const handleMarkAsPaid = async (payoutId: string) => {
        setUpdatingId(payoutId);
        try {
            await updatePayoutStatus(payoutId, PayoutStatus.Paid);
            addToast('Comisión marcada como pagada.', 'success');
            await fetchPayouts();
        } catch (error: any) {
            const errorMessage = error.message || "Error al marcar como pagada.";
            addToast(errorMessage, 'error');
            console.error("Failed to mark as paid", error);
        } finally {
            setUpdatingId(null);
        }
    };
    
    const { totalPending, totalPaid } = useMemo(() => {
        return payouts.reduce((acc, p) => {
            if (p.status === PayoutStatus.Pending) {
                acc.totalPending += p.commissionAmount;
            } else if (p.status === PayoutStatus.Paid) {
                acc.totalPaid += p.commissionAmount;
            }
            return acc;
        }, { totalPending: 0, totalPaid: 0 });
    }, [payouts]);

    const getClientName = (clientId: string) => allClients.find(c => c.id === clientId)?.name || 'N/A';

    return (
        <div className="bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
            <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark">
                <h3 className="text-xl font-semibold dark:text-white">Historial de Comisiones</h3>
                <div className="flex flex-wrap gap-4 mt-2 text-sm">
                    <p className="dark:text-gray-300">Total Pendiente: <span className="font-bold text-orange-500">${totalPending.toLocaleString('en-US')}</span></p>
                    <p className="dark:text-gray-300">Total Pagado: <span className="font-bold text-aliant-turquoise">${totalPaid.toLocaleString('en-US')}</span></p>
                </div>
            </div>
            
            {loading ? <div className="p-8 flex justify-center"><Spinner /></div>
            : payouts.length === 0 ? (
                <EmptyState
                    icon={<ReceiptPercentIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                    title="Sin comisiones generadas"
                    message="Las comisiones se generarán automáticamente cuando un cliente vinculado realice un pago que sea aprobado."
                />
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                        <thead className="bg-gray-50 dark:bg-aliant-blue-dark">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Fecha Pago Cliente</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Cliente</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Monto Comisión</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Estado</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="bg-aliant-grey-light dark:bg-aliant-blue divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                            {payouts.map(p => (
                                <tr key={p.id} className="transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-white/5">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-aliant-grey dark:text-gray-400">{new Date(p.clientPaymentDate).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm dark:text-white">{getClientName(p.clientId)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right dark:text-white">${p.commissionAmount.toLocaleString('en-US')}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${payoutStatusColors[p.status]}`}>{p.status}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                                        {p.status === 'Pendiente' ? (
                                            updatingId === p.id ? <div className="flex justify-center"><Spinner size="sm" /></div> :
                                            isAdmin && (
                                                <button onClick={() => handleMarkAsPaid(p.id)} className="text-aliant-turquoise hover:opacity-80 font-medium flex items-center justify-center mx-auto gap-1 p-1 rounded-md hover:bg-aliant-turquoise/10 transition-colors" title="Marcar como pagado">
                                                    <CheckCircleIcon className="h-5 w-5"/> Pagar
                                                </button>
                                            )
                                        ) : (
                                            <span className="text-gray-400 text-xs">Pagado el {p.payoutDate ? new Date(p.payoutDate).toLocaleDateString() : ''}</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            
        </div>
    );
};

export default PayoutsTab;
