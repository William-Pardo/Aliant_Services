import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { Client, TimeLog } from '../../types';
import { PlusIcon, ClockIcon, CalculatorIcon } from '../../components/icons/Icons';
import { getTimeLogsByClientId } from '../../services/timeLogService';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import TimeLogForm from '../../components/TimeLogForm';

const SummaryCard: React.FC<{ title: string; value: string; icon: React.ReactNode; iconBgClass: string; }> = ({ title, value, icon, iconBgClass }) => (
    <div className="bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md flex items-center border border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <div className={`p-3 rounded-full mr-4 ${iconBgClass}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-aliant-grey dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold dark:text-white">{value}</p>
        </div>
    </div>
);


const TimeCostTab: React.FC<{ client: Client }> = ({ client }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
        const data = await getTimeLogsByClientId(client.id);
        setLogs(data);
    } catch(error){
        console.error("Failed to fetch time logs:", error);
    } finally {
        setLoading(false);
    }
  }, [client.id]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const { totalHours, totalCost } = useMemo(() => {
    return logs.reduce((acc, log) => {
        acc.totalHours += log.hours;
        acc.totalCost += log.cost;
        return acc;
    }, { totalHours: 0, totalCost: 0 });
  }, [logs]);

  return (
    <div>
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <SummaryCard title="Total Horas Registradas" value={`${totalHours.toFixed(1)}h`} icon={<ClockIcon className="h-6 w-6 text-orange-500" />} iconBgClass="bg-orange-500/10 dark:bg-orange-500/20" />
            <SummaryCard title="Costo Total Estimado" value={`$${totalCost.toLocaleString('en-US')}`} icon={<CalculatorIcon className="h-6 w-6 text-aliant-turquoise" />} iconBgClass="bg-aliant-turquoise/10 dark:bg-aliant-turquoise/20" />
        </div>
        
        {/* Time Logs List */}
        <div className="bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
           <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark flex justify-between items-center">
            <h3 className="text-xl font-semibold">Historial de Registros</h3>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]">
                 <PlusIcon className="h-5 w-5 mr-2" />
                 Registrar Horas
            </button>
          </div>
          
            {loading ? (
                <div className="p-8 flex justify-center items-center"><Spinner /></div>
            ) : logs.length === 0 ? (
                <EmptyState
                    icon={<ClockIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                    title="Sin horas registradas"
                    message="Registra el tiempo invertido en las fases del proyecto para analizar costos y rentabilidad."
                    action={
                        <button onClick={() => setIsModalOpen(true)} className="flex items-center mx-auto bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]">
                            <PlusIcon className="h-5 w-5 mr-2" />
                            Registrar Horas
                        </button>
                    }
                />
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                        <thead className="bg-gray-50 dark:bg-aliant-blue-dark">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Fecha</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Fase</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Horas</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Costo</th>
                            </tr>
                        </thead>
                        <tbody className="bg-aliant-grey-light dark:bg-aliant-blue divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                            {logs.map(log => (
                                <tr key={log.id} className="transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-white/5">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-aliant-grey dark:text-gray-400">{new Date(log.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium dark:text-white">{log.phase}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-aliant-grey dark:text-gray-400">{log.hours.toFixed(1)}h</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-aliant-grey dark:text-gray-400">${log.cost.toLocaleString('en-US')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

        <Modal title="Registrar Horas y Costos" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
            <TimeLogForm clientId={client.id} onFinished={() => {
                setIsModalOpen(false);
                fetchLogs(); // Refetch logs to show the new entry
            }} />
        </Modal>
    </div>
  );
};

   export default TimeCostTab;
