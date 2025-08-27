import React, { useState } from 'react';
import { useReferrals } from '../context/ReferralContext';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { PlusIcon, UserPlusIcon } from '../components/icons/Icons';
import ReferralItem from '../components/ReferralItem';
import ReferralForm from '../components/ReferralForm';

const ReferralsDashboard: React.FC = () => {
  const { referrals, loading, error } = useReferrals();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold dark:text-white">Referidos</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Añadir Referido
        </button>
      </div>

      <div className="bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
        {loading ? (
            <div className="p-8 flex justify-center items-center"><Spinner /></div>
        ) : error ? (
            <p className="p-4 text-center text-aliant-coral">{error}</p>
        ) : referrals.length === 0 ? (
            <EmptyState
                icon={<UserPlusIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                title="Añade tu primer referido"
                message="Crea un programa de referidos para expandir tu red de clientes y aumentar tus ingresos."
                action={
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center mx-auto bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Añadir Referido
                    </button>
                }
            />
        ) : (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                    <thead className="bg-gray-50 dark:bg-aliant-blue-dark">
                        <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Nombre</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Comisión</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Clientes Vinculados</th>
                        <th scope="col" className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
                        </tr>
                    </thead>
                    <tbody className="bg-aliant-grey-light dark:bg-aliant-blue divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                        {referrals.map(referral => (
                        <ReferralItem key={referral.id} referral={referral} />
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>
      
      <Modal title="Añadir Nuevo Referido" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} size="4xl">
        <ReferralForm onFinished={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default ReferralsDashboard;
