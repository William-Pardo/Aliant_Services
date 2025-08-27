
import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import type { Referral } from '../types';
import { getReferralById } from '../services/referralService';
import Spinner from '../components/Spinner';
import { ChevronLeftIcon } from '../components/icons/Icons';

import ReferralSummaryTab from './referralDetail/SummaryTab';
import ReferralPayoutsTab from './referralDetail/PayoutsTab';
import ReferralNotificationsTab from './referralDetail/NotificationsTab';

const tabs = [
  { name: 'Resumen', path: 'summary' },
  { name: 'Pagos y Comisiones', path: 'payouts' },
  { name: 'Notificaciones', path: 'notifications' },
];

const ReferralDetail: React.FC = () => {
    const { referralId } = useParams<{ referralId: string }>();
    const location = useLocation();
    const navigate = useNavigate();
    const [referral, setReferral] = useState<Referral | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const activeTab = location.hash.substring(1) || 'summary';

    useEffect(() => {
        const fetchReferral = async () => {
            if (!referralId) {
                setError('No se proporcionó ID de referido.');
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const data = await getReferralById(referralId);
                if (data) setReferral(data);
                else setError('Referido no encontrado.');
            } catch (err) {
                setError('Error al cargar el referido.');
            } finally {
                setLoading(false);
            }
        };
        fetchReferral();
    }, [referralId]);

    const renderTabContent = () => {
        if (!referral) return null;
        switch(activeTab) {
            case 'summary':
                return <ReferralSummaryTab referral={referral} />;
            case 'payouts':
                return <ReferralPayoutsTab referral={referral} />;
            case 'notifications':
                return <ReferralNotificationsTab referral={referral} />;
            default:
                return <div className="p-6 bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md mt-4"><h3 className="text-xl font-semibold">Pestaña no encontrada</h3></div>;
        }
    };
    
    if (loading) return <div className="flex justify-center items-center h-64"><Spinner /></div>;
    if (error) return <p className="text-aliant-coral text-center p-4">{error}</p>;
    if (!referral) return <p className="text-center p-4">No se encontró el referido.</p>;

    return (
        <div>
            <button onClick={() => navigate(-1)} className="flex items-center text-sm font-medium text-aliant-grey dark:text-gray-400 hover:text-aliant-coral dark:hover:text-white transition-colors mb-4 group">
                <ChevronLeftIcon className="h-5 w-5 mr-1 transform group-hover:-translate-x-1 transition-transform" />
                Volver
            </button>
            <div className="mb-6">
                <h1 className="text-3xl font-bold dark:text-white">{referral.name}</h1>
                <p className="text-lg text-aliant-grey dark:text-gray-400 mt-1">{referral.email} - {referral.phone}</p>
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
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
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

export default ReferralDetail;
