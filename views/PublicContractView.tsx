

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getContractByShareableId } from '../services/contractService';
import { getClientById } from '../services/clientService';
import type { Contract, Client } from '../types';
import { ContractStatus } from '../types';
import Spinner from '../components/Spinner';

// Import contract components
import AliantGoContract from '../components/contracts/AliantGoContract';
import AliantProContract from '../components/contracts/AliantProContract';
import AliantPlusContract from '../components/contracts/AliantPlusContract';
import { CheckCircleIcon } from '../components/icons/Icons';

const PublicContractView: React.FC = () => {
    const { shareableId } = useParams<{ shareableId: string }>();
    const [contract, setContract] = useState<Contract | null>(null);
    const [client, setClient] = useState<Client | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSigned, setIsSigned] = useState(false);

    useEffect(() => {
        const fetchContract = async () => {
            if (!shareableId) {
                setError('Enlace de contrato no válido.');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const contractData = await getContractByShareableId(shareableId);
                if (!contractData) {
                    setError('Contrato no encontrado o el enlace ha expirado.');
                    return;
                }
                
                if (contractData.status === ContractStatus.Signed) {
                    setIsSigned(true);
                }

                const clientData = await getClientById(contractData.clientId);
                if (!clientData) {
                    setError('No se pudo cargar la información del cliente asociada a este contrato.');
                    return;
                }
                
                setContract(contractData);
                setClient(clientData);

            } catch (err) {
                setError('Ocurrió un error al cargar el contrato.');
            } finally {
                setLoading(false);
            }
        };

        fetchContract();
    }, [shareableId]);
    
    const handleFinish = () => {
        setIsSigned(true);
    };

    const renderContract = () => {
        if (!contract || !client) return null;

        switch (contract.serviceType) {
            case 'Aliant Go':
                return <AliantGoContract client={client} contract={contract} onFinish={handleFinish} />;
            case 'Aliant Pro':
                return <AliantProContract client={client} contract={contract} onFinish={handleFinish} />;
            case 'Aliant Plus':
                return <AliantPlusContract client={client} contract={contract} onFinish={handleFinish} />;
            default:
                // For generic contracts, we can implement a view later.
                // For now, this covers the custom ones.
                return <div className="text-center p-8">Este tipo de contrato no tiene una vista de firma pública todavía.</div>;
        }
    };
    
    return (
        <div className="min-h-screen bg-aliant-grey-light dark:bg-aliant-blue-dark p-4 sm:p-8 flex flex-col items-center">
             <div className="w-full max-w-5xl">
                <header className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-aliant-blue dark:text-white">Aliant<span className="text-aliant-coral">.</span></h1>
                    <p className="text-aliant-grey dark:text-gray-400">Portal de Firma de Contratos</p>
                </header>
            
                <main className="bg-white dark:bg-aliant-blue rounded-2xl shadow-2xl p-6 sm:p-10 border border-gray-200 dark:border-gray-700">
                    {loading ? (
                        <div className="flex justify-center items-center h-64"><Spinner /></div>
                    ) : error ? (
                        <p className="text-center text-aliant-coral">{error}</p>
                    ) : isSigned ? (
                         <div className="text-center py-16 animate-scaleIn">
                            <CheckCircleIcon className="h-20 w-20 text-aliant-turquoise mx-auto" />
                            <h2 className="mt-4 text-2xl font-bold dark:text-white">¡Gracias por firmar!</h2>
                            <p className="mt-2 text-aliant-grey dark:text-gray-400">Hemos recibido tu firma. Tu contrato ha sido procesado.</p>
                            <p className="mt-1 text-sm text-aliant-grey dark:text-gray-400">Puedes cerrar esta ventana.</p>
                        </div>
                    ) : (
                        renderContract()
                    )}
                </main>
             </div>
        </div>
    );
};

export default PublicContractView;
