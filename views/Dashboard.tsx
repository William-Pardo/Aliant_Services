
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useReferrals } from '../context/ReferralContext';
import { getAllPayments, getPaymentsByClientId } from '../services/paymentService';
import { getAllPayouts } from '../services/payoutService';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import ClientItem from '../components/ClientItem';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import ClientForm from '../components/ClientForm';
import EmptyState from '../components/EmptyState';
import { PlusIcon, UserGroupIcon, CurrencyDollarIcon, ClockIcon, ExclamationCircleIcon, ExclamationTriangleIcon, ShieldCheckIcon, UserPlusIcon } from '../components/icons/Icons';
import { Client, ClientStatus, Payment, Payout, PaymentStatus, PayoutStatus } from '../types';
import StatCard from '../components/StatCard';


const Dashboard: React.FC = () => {
  const { clients, loading: clientsLoading, hasMore, loadMoreClients, error: clientsError, refetchClients } = useData();
  const { referrals, loading: referralsLoading } = useReferrals();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allPayments, setAllPayments] = useState<Payment[]>([]);
  const [allPayouts, setAllPayouts] = useState<Payout[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const fetchData = async () => {
        setLoadingData(true);
        try {
            const [paymentsData, payoutsData] = await Promise.all([
                getAllPayments(),
                getAllPayouts()
            ]);
            setAllPayments(paymentsData);
            setAllPayouts(payoutsData);
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setLoadingData(false);
        }
    };
    fetchData();
  }, []);

  const actionItems = useMemo(() => {
    const items: { id: string, text: string, link: string, type: 'danger' | 'warning' }[] = [];

    // 1. Overdue clients
    const overdueClients = clients.filter(c => c.status === ClientStatus.Overdue);
    overdueClients.forEach(c => {
        items.push({
            id: `overdue-${c.id}`,
            text: `El cliente '${c.name}' tiene un pago vencido.`,
            link: `/client/${c.id}#payments`,
            type: 'danger'
        });
    });

    // 2. Pending payment proofs
    const pendingPayments = allPayments.filter(p => p.status === PaymentStatus.Pending);
    pendingPayments.forEach(p => {
        const clientName = clients.find(c => c.id === p.clientId)?.name || 'Desconocido';
        items.push({
            id: `pending-payment-${p.id}`,
            text: `Hay un comprobante de pago de '${clientName}' por aprobar.`,
            link: `/client/${p.clientId}#payments`,
            type: 'warning'
        });
    });

    // 3. Pending payouts
    const pendingPayouts = allPayouts.filter(p => p.status === PayoutStatus.Pending);
    const pendingPayoutsByReferral: { [key: string]: number } = {};
    pendingPayouts.forEach(p => {
        if (!pendingPayoutsByReferral[p.referralId]) {
            pendingPayoutsByReferral[p.referralId] = 0;
        }
        pendingPayoutsByReferral[p.referralId] += p.commissionAmount;
    });

    Object.keys(pendingPayoutsByReferral).forEach(referralId => {
        const referralName = referrals.find(r => r.id === referralId)?.name || 'Desconocido';
        items.push({
            id: `pending-payout-${referralId}`,
            text: `El referido '${referralName}' tiene comisiones pendientes de pago.`,
            link: `/referrals/${referralId}#payouts`,
            type: 'warning'
        });
    });

    return items;
  }, [clients, allPayments, allPayouts, referrals]);


  const totalClients = clients.length + (hasMore ? '+' : '');
  const activeClients = clients.filter(c => c.status === ClientStatus.Active).length;
  const pendingClients = clients.filter(c => c.status === ClientStatus.Pending).length;
  const overdueClientsCount = clients.filter(c => c.status === ClientStatus.Overdue).length;
  
  const loading = clientsLoading || referralsLoading || loadingData;


  return (
    <div>
      <h1 className="text-3xl font-bold dark:text-white mb-6">Dashboard</h1>

      {/* Action Center - Admin only */}
      {isAdmin && (
        <div className="mb-6 bg-white dark:bg-aliant-blue p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
          <h2 className="text-xl font-semibold mb-4 dark:text-white">Necesita Atención</h2>
          {loading ? <div className="flex justify-center p-4"><Spinner/></div> :
              actionItems.length > 0 ? (
                  <ul className="space-y-3">
                      {actionItems.map(item => (
                          <li key={item.id} className="p-3 rounded-md bg-gray-50 dark:bg-aliant-blue-dark flex items-center justify-between transition-transform duration-200 hover:scale-[1.02]">
                              <div className="flex items-center">
                                  <ExclamationTriangleIcon className={`h-5 w-5 mr-3 ${item.type === 'danger' ? 'text-aliant-coral' : 'text-orange-500'}`} />
                                  <span className="text-sm dark:text-gray-200">{item.text}</span>
                              </div>
                              <Link to={item.link} className="text-sm font-semibold text-aliant-coral hover:underline">
                                  Resolver
                              </Link>
                          </li>
                      ))}
                  </ul>
              ) : (
                  <div className="text-center py-8">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-aliant-turquoise/10">
                          <ShieldCheckIcon className="h-10 w-10 text-aliant-turquoise" />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-aliant-blue dark:text-white">¡Todo en orden!</h3>
                      <p className="mt-2 text-sm text-aliant-grey dark:text-gray-400">No hay acciones urgentes pendientes en este momento.</p>
                  </div>
              )
          }
        </div>
      )}
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard title="Total Clientes" value={totalClients} icon={<UserGroupIcon className="h-6 w-6 text-aliant-coral" />} iconBgClass="bg-aliant-coral/10 dark:bg-aliant-coral/20" />
        <StatCard title="Clientes Activos" value={String(activeClients)} icon={<CurrencyDollarIcon className="h-6 w-6 text-aliant-turquoise" />} iconBgClass="bg-aliant-turquoise/10 dark:bg-aliant-turquoise/20" />
        <StatCard title="Proyectos Pendientes" value={String(pendingClients)} icon={<ClockIcon className="h-6 w-6 text-orange-500" />} iconBgClass="bg-orange-500/10 dark:bg-orange-500/20" />
        <StatCard title="Pagos Vencidos" value={String(overdueClientsCount)} icon={<ExclamationCircleIcon className="h-6 w-6 text-aliant-coral" />} iconBgClass="bg-aliant-coral/10 dark:bg-aliant-coral/20" />
      </div>

      {/* Client List */}
      <div className="bg-white dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark flex justify-between items-center">
          <h2 className="text-xl font-semibold">Clientes Recientes</h2>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Añadir Cliente
          </button>
        </div>

        {clientsLoading && clients.length === 0 ? (
          <div className="p-8 flex justify-center items-center">
            <Spinner />
          </div>
        ) : clientsError ? (
            <p className="p-4 text-aliant-coral text-center">{clientsError}</p>
        ) : clients.length === 0 ? (
            <EmptyState
                icon={<UserPlusIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                title="Añade tu primer cliente"
                message="Gestiona todos tus clientes, proyectos y pagos en un solo lugar para empezar a organizarte."
                action={
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center mx-auto bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Añadir Cliente
                    </button>
                }
            />
        ) : (
          <>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                    <thead className="bg-gray-50 dark:bg-aliant-blue-dark">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Nombre</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Estado</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Próximo Pago</th>
                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-aliant-blue divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                        {clients.map(client => (
                            <ClientItem key={client.id} client={client} />
                        ))}
                    </tbody>
                </table>
            </div>
            {hasMore && (
                <div className="p-4 border-t border-gray-200 dark:border-aliant-blue-dark text-center">
                    <button 
                        onClick={loadMoreClients}
                        disabled={loadingData}
                        className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-aliant-blue dark:text-gray-200 font-bold py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50"
                    >
                        {loadingData ? 'Cargando...' : 'Cargar más'}
                    </button>
                </div>
            )}
           </>
        )}
      </div>

      <Modal title="Añadir Nuevo Cliente" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <ClientForm onFinished={() => { setIsModalOpen(false); refetchClients(); }} />
      </Modal>

    </div>
  );
};

export default Dashboard;
