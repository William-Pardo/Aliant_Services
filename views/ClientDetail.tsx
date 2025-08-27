
import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { getClientById } from '../services/clientService';
import type { Client } from '../types';
import Spinner from '../components/Spinner';
import { ChevronLeftIcon } from '../components/icons/Icons';

import SummaryTab from './clientDetail/SummaryTab';
import NotificationsTab from './clientDetail/NotificationsTab';
import PaymentsTab from './clientDetail/PaymentsTab';
import TimeCostTab from './clientDetail/TimeCostTab';
import ContractsTab from './clientDetail/ContractsTab';

const tabs = [
  { name: 'Resumen', path: 'summary' },
  { name: 'Contratos', path: 'contracts' },
  { name: 'Notificaciones', path: 'notifications' },
  { name: 'Pagos', path: 'payments' },
  { name: 'Horas y Costos', path: 'time-cost' },
];

const ClientDetail: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const activeTab = location.hash.substring(1) || 'summary';

  useEffect(() => {
    const fetchClient = async () => {
      if (!clientId) {
        setError('No se proporcionó ID de cliente.');
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const clientData = await getClientById(clientId);
        if (clientData) {
          setClient(clientData);
        } else {
          setError('Cliente no encontrado.');
        }
      } catch (err) {
        setError('Error al cargar el cliente.');
      } finally {
        setLoading(false);
      }
    };
    fetchClient();
  }, [clientId]);

  const renderTabContent = () => {
    if(!client) return null;
    switch (activeTab) {
      case 'summary':
        return <SummaryTab client={client} />;
      case 'contracts':
        return <ContractsTab client={client} />;
      case 'notifications':
        return <NotificationsTab client={client} />;
      case 'payments':
        return <PaymentsTab client={client} />;
      case 'time-cost':
        return <TimeCostTab client={client} />;
      default:
        return <div className="p-6 bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md mt-4"><h3 className="text-xl font-semibold">{tabs.find(t=>t.path === activeTab)?.name}</h3><p className="mt-2 text-aliant-grey dark:text-gray-400">Contenido para esta pestaña no implementado.</p></div>;
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner /></div>;
  if (error) return <p className="text-aliant-coral text-center p-4">{error}</p>;
  if (!client) return <p className="text-center p-4">No se encontró el cliente.</p>;

  return (
    <div>
        <button onClick={() => navigate(-1)} className="flex items-center text-sm font-medium text-aliant-grey dark:text-gray-400 hover:text-aliant-coral dark:hover:text-white transition-colors mb-4 group">
            <ChevronLeftIcon className="h-5 w-5 mr-1 transform group-hover:-translate-x-1 transition-transform" />
            Volver
        </button>

      <div className="mb-6">
          <h1 className="text-3xl font-bold dark:text-white">{client.name}</h1>
          <p className="text-lg text-aliant-grey dark:text-gray-400 mt-1">{client.contactPerson} - {client.email}</p>
      </div>

      <div className="border-b border-gray-200 dark:border-aliant-blue-dark">
        <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab) => (
            <Link
              key={tab.name}
              to={`#${tab.path}`}
              className={`${
                activeTab === tab.path
                  ? 'border-aliant-coral text-aliant-coral'
                  : 'border-transparent text-aliant-grey hover:text-aliant-blue hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-500'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              {tab.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-4">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default ClientDetail;
