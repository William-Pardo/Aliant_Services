import React, { useState, useEffect, useCallback } from 'react';
import type { Client, Payment } from '../../types';
import { PaymentStatus } from '../../types';
import { PlusIcon, CheckCircleIcon, XCircleIcon, DocumentPlusIcon } from '../../components/icons/Icons';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { getPaymentsByClientId, updatePaymentStatus } from '../../services/paymentService';
import PaymentUploadForm from '../../components/PaymentUploadForm';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

const paymentStatusColors: { [key in PaymentStatus]: string } = {
  [PaymentStatus.Approved]: 'bg-aliant-turquoise/20 text-aliant-turquoise dark:bg-aliant-turquoise/30 dark:text-white',
  [PaymentStatus.Pending]: 'bg-orange-400/20 text-orange-500 dark:bg-orange-400/30 dark:text-white',
  [PaymentStatus.Rejected]: 'bg-aliant-coral/20 text-aliant-coral dark:bg-aliant-coral/30 dark:text-white',
};

const PaymentsTab: React.FC<{ client: Client }> = ({ client }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { addToast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
        const data = await getPaymentsByClientId(client.id);
        setPayments(data);
    } catch (error) {
        console.error("Failed to fetch payments", error);
    } finally {
        setLoading(false);
    }
  }, [client.id]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleUpdateStatus = async (paymentId: string, status: PaymentStatus) => {
    setUpdatingId(paymentId);
    try {
        await updatePaymentStatus(paymentId, status);
        addToast(`Estado del pago actualizado a '${status}'.`, 'success');
        await fetchPayments(); // Refetch to show updated status
    } catch(error: any) {
        const errorMessage = error.message || "Error al actualizar el estado del pago.";
        addToast(errorMessage, 'error');
        console.error("Failed to update payment status", error);
    } finally {
        setUpdatingId(null);
    }
  };

  return (
    <>
      <div className="bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark flex justify-between items-center">
          <h3 className="text-xl font-semibold">Historial de Pagos</h3>
          {isAdmin && (
            <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]"
            >
                <PlusIcon className="h-5 w-5 mr-2" />
                Subir Comprobante
            </button>
           )}
        </div>
        
        {loading ? (
            <div className="p-8 flex justify-center"><Spinner /></div>
        ) : payments.length === 0 ? (
            <EmptyState
                icon={<DocumentPlusIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                title="Sin pagos registrados"
                message="Registra los pagos de tus clientes para llevar un control financiero preciso y claro."
                action={ isAdmin && (
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center mx-auto bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Subir Comprobante
                    </button>
                )}
            />
        ) : (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                    <thead className="bg-gray-50 dark:bg-aliant-blue-dark">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Fecha</th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Monto</th>
                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Estado</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Comprobante</th>
                            {isAdmin && <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Acciones</th>}
                        </tr>
                    </thead>
                    <tbody className="bg-aliant-grey-light dark:bg-aliant-blue divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                        {payments.map(payment => (
                            <tr key={payment.id} className="transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-white/5">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-aliant-grey dark:text-gray-400">{new Date(payment.date).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-right dark:text-white">${payment.amount.toLocaleString('en-US')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${paymentStatusColors[payment.status]}`}>
                                        {payment.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-aliant-grey dark:text-gray-400 truncate max-w-xs">{payment.fileName || 'N/A'}</td>
                                {isAdmin && (
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        {payment.status === 'Pendiente' ? (
                                            <div className="flex items-center justify-center space-x-2">
                                                {updatingId === payment.id ? <Spinner size="sm"/> :
                                                <>
                                                    <button onClick={() => handleUpdateStatus(payment.id, PaymentStatus.Approved)} className="text-aliant-turquoise hover:opacity-80 p-1 rounded-full transition-opacity" title="Aprobar"><CheckCircleIcon className="h-5 w-5"/></button>
                                                    <button onClick={() => handleUpdateStatus(payment.id, PaymentStatus.Rejected)} className="text-aliant-coral hover:opacity-80 p-1 rounded-full transition-opacity" title="Rechazar"><XCircleIcon className="h-5 w-5"/></button>
                                                </>
                                                }
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">-</span>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>
      <Modal title="Subir Comprobante de Pago" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <PaymentUploadForm client={client} onFinished={() => { setIsModalOpen(false); fetchPayments(); }} />
      </Modal>
    </>
  );
};

export default PaymentsTab;
