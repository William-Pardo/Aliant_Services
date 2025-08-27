import React, { useState, useCallback, useEffect } from 'react';
import type { Client, ChurnRiskPrediction } from '../../types';
import { getChurnRiskPrediction } from '../../services/geminiService';
import Spinner from '../../components/Spinner';
import { SparklesIcon, CheckIcon } from '../../components/icons/Icons';
import { useAuth } from '../../context/AuthContext';

interface ChurnRiskCardProps {
    client: Client;
}

const ChurnRiskCard: React.FC<ChurnRiskCardProps> = ({ client }) => {
    const [prediction, setPrediction] = useState<ChurnRiskPrediction | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const fetchPrediction = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            // Simulate fetching client activity data
            const activityData = {
                loginsLast30d: Math.floor(Math.random() * 30),
                featuresUsed: Math.floor(Math.random() * 10),
                supportTickets: Math.floor(Math.random() * 3),
            };
            const result = await getChurnRiskPrediction(client, activityData);
            setPrediction(result);
        } catch (err: any) {
            setError('No se pudo obtener la predicción.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [client]);

    useEffect(() => {
        fetchPrediction();
    }, [fetchPrediction]);

    const riskMeterColor = {
        'Bajo': 'text-aliant-turquoise',
        'Medio': 'text-orange-500',
        'Alto': 'text-aliant-coral',
    };
    
    const riskBGColor = {
        'Bajo': 'bg-aliant-turquoise',
        'Medio': 'bg-orange-500',
        'Alto': 'bg-aliant-coral',
    };

    const riskMeterPosition = {
        'Bajo': '0%',
        'Medio': '50%',
        'Alto': '100%',
    };

    const renderContent = () => {
        if (loading) {
            return <div className="flex justify-center items-center h-40"><Spinner /></div>;
        }
        if (error || !prediction) {
            return <p className="text-center text-sm text-aliant-coral">{error}</p>;
        }
        
        return (
            <>
                <div className="text-center">
                    <div className="relative w-full h-2 bg-gray-200 dark:bg-aliant-blue-dark rounded-full mb-2">
                        <div className="absolute top-0 left-0 h-2 w-1/3 bg-aliant-turquoise rounded-l-full"></div>
                        <div className="absolute top-0 left-1/3 h-2 w-1/3 bg-orange-500"></div>
                        <div className="absolute top-0 left-2/3 h-2 w-1/3 bg-aliant-coral rounded-r-full"></div>
                        <div
                            className="absolute top-1/2 -mt-2 w-4 h-4 rounded-full bg-white border-2 border-gray-500 dark:border-gray-300 transform -translate-x-1/2 transition-all duration-500"
                            style={{ left: riskMeterPosition[prediction.riskLevel] }}
                        ></div>
                    </div>
                    
                    <p className={`text-2xl font-bold ${riskMeterColor[prediction.riskLevel]}`}>{prediction.riskLevel}</p>
                    <p className="mt-2 text-sm text-aliant-grey dark:text-gray-400">{prediction.justification}</p>
                </div>

                {prediction.recommendations && prediction.recommendations.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-gray-200 dark:border-aliant-blue-dark">
                        <h4 className="text-sm font-semibold text-aliant-blue dark:text-white mb-3 flex items-center">
                            <SparklesIcon className="h-4 w-4 mr-2 text-aliant-turquoise" />
                            Acciones Recomendadas
                        </h4>
                        <ul className="space-y-2">
                            {prediction.recommendations.map((action, index) => (
                                <li key={index} className="flex items-start text-sm">
                                    <CheckIcon className="h-4 w-4 text-aliant-turquoise mr-2 mt-0.5 flex-shrink-0" />
                                    <span className="text-aliant-grey dark:text-gray-300">{action}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </>
        );
    }

    return (
        <div className="bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">Riesgo de Abandono (IA)</h3>
                <button 
                    onClick={fetchPrediction} 
                    disabled={loading || !isAdmin}
                    className="p-1.5 text-aliant-turquoise hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                    title={isAdmin ? "Re-evaluar riesgo" : "Acción solo para administradores"}
                >
                    <SparklesIcon className="h-5 w-5" />
                </button>
            </div>
            {renderContent()}
        </div>
    );
};

export default ChurnRiskCard;
