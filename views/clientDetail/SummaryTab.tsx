import React from 'react';
import type { Client } from '../../types';
import { statusColors } from '../../components/ClientItem';
import ChurnRiskCard from './ChurnRiskCard';

interface SummaryTabProps {
  client: Client;
}

const InfoItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div>
        <dt className="text-sm font-medium text-aliant-grey dark:text-gray-400">{label}</dt>
        <dd className="mt-1 text-sm dark:text-white">{value}</dd>
    </div>
);


const SummaryTab: React.FC<SummaryTabProps> = ({ client }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <div className="bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-4">Información Detallada</h3>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-8">
                    <InfoItem label="Nombre Contacto" value={client.contactPerson} />
                    <InfoItem label="Email" value={<a href={`mailto:${client.email}`} className="text-aliant-coral hover:underline">{client.email}</a>} />
                    <InfoItem label="Teléfono" value={client.phone || 'N/A'} />
                    <InfoItem label="Fecha de Creación" value={new Date(client.creationDate).toLocaleDateString()} />
                    <InfoItem label="Próximo Pago" value={new Date(client.nextPaymentDate).toLocaleDateString()} />
                    <InfoItem label="Estado" value={<span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[client.status]}`}>{client.status}</span>} />
                </dl>
            </div>
        </div>
        <div className="space-y-6">
            <ChurnRiskCard client={client} />
            <div className="bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-4">Estado de Errores</h3>
                <div className="text-center py-8">
                    <div className="mx-auto h-16 w-16 text-aliant-turquoise bg-aliant-turquoise/10 dark:bg-aliant-turquoise/20 flex items-center justify-center rounded-full">
                        <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <p className="mt-4 text-lg font-medium dark:text-white">Sin Errores</p>
                    <p className="mt-1 text-sm text-aliant-grey dark:text-gray-400">Todos los sistemas funcionan correctamente.</p>
                </div>
            </div>
        </div>
    </div>
  );
};

export default SummaryTab;
