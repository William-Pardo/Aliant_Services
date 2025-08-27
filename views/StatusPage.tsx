import React, { useState, useEffect } from 'react';
import { getSystemStatus, getIncidents } from '../services/statusService';
import type { SystemComponent, Incident } from '../types';
import { SystemStatus } from '../types';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import { ShieldCheckIcon, ShieldExclamationIcon } from '../components/icons/Icons';


const StatusPage: React.FC = () => {
    const [components, setComponents] = useState<SystemComponent[]>([]);
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [componentsData, incidentsData] = await Promise.all([
                    getSystemStatus(),
                    getIncidents()
                ]);
                setComponents(componentsData);
                setIncidents(incidentsData);
            } catch (error) {
                console.error("Failed to fetch system status data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);
    
    const statusInfo: { [key in SystemStatus]: { color: string; icon: React.ReactNode } } = {
        [SystemStatus.Operational]: { color: 'text-aliant-turquoise', icon: <ShieldCheckIcon className="h-5 w-5" /> },
        [SystemStatus.Degraded]: { color: 'text-orange-500', icon: <ShieldExclamationIcon className="h-5 w-5" /> },
        [SystemStatus.Outage]: { color: 'text-aliant-coral', icon: <ShieldExclamationIcon className="h-5 w-5" /> },
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Spinner /></div>;
    }

    const overallStatus = components.some(c => c.status === SystemStatus.Outage) ? SystemStatus.Outage :
                         components.some(c => c.status === SystemStatus.Degraded) ? SystemStatus.Degraded :
                         SystemStatus.Operational;

    return (
        <div>
            <h1 className="text-3xl font-bold dark:text-white mb-2">Estado del Sistema</h1>
            
            <div className={`p-4 rounded-lg mb-8 transition-colors ${overallStatus === SystemStatus.Operational ? 'bg-aliant-turquoise/10' : 'bg-aliant-coral/10'}`}>
                <div className="flex items-center">
                    <div className={`mr-4 ${statusInfo[overallStatus].color}`}>{statusInfo[overallStatus].icon}</div>
                    <p className={`font-semibold ${statusInfo[overallStatus].color}`}>
                        {overallStatus === SystemStatus.Operational ? 'Todos los sistemas están operacionales.' : 'Algunos sistemas están experimentando problemas.'}
                    </p>
                </div>
            </div>

            {/* System Components Status */}
            <div className="space-y-4 mb-8">
                 {components.map(comp => (
                    <div key={comp.id} className="bg-aliant-grey-light dark:bg-aliant-blue p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 flex justify-between items-center transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
                       <div className="flex items-center">
                           <div className={`mr-4 p-2 rounded-full transition-colors ${statusInfo[comp.status].color} ${statusInfo[comp.status].color.includes('turquoise') ? 'bg-aliant-turquoise/10' : statusInfo[comp.status].color.includes('orange') ? 'bg-orange-500/10' : 'bg-aliant-coral/10'}`}>
                                <comp.icon className="h-6 w-6" />
                           </div>
                           <div>
                               <p className="font-semibold dark:text-white">{comp.name}</p>
                               <p className={`text-sm font-medium ${statusInfo[comp.status].color}`}>{comp.status}</p>
                           </div>
                       </div>
                       <div className="text-right">
                           <p className="text-sm text-aliant-grey dark:text-gray-400">Uptime (90d)</p>
                           <p className="font-semibold dark:text-white">{comp.uptime90d.toFixed(2)}%</p>
                       </div>
                    </div>
                ))}
            </div>

            {/* Incidents History */}
            <div>
                <h2 className="text-2xl font-bold dark:text-white mb-4">Historial de Incidentes</h2>
                 {incidents.length > 0 ? (
                    <div className="flow-root">
                        <ul role="list" className="-mb-8">
                           {incidents.map((incident, incidentIdx) => (
                               <li key={incident.id}>
                                   <div className="relative pb-8">
                                       {incidentIdx !== incidents.length - 1 ? (
                                           <span className="absolute left-5 top-5 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700" aria-hidden="true" />
                                       ) : null}
                                       <div className="relative flex items-start space-x-3">
                                           <div className="relative">
                                               <div className={`h-10 w-10 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-aliant-blue bg-aliant-grey-light dark:bg-aliant-blue ${statusInfo[incident.updates[0].status].color}`}>
                                                    {statusInfo[incident.updates[0].status].icon}
                                               </div>
                                           </div>
                                           <div className="min-w-0 flex-1">
                                               <div>
                                                   <div className="text-sm">
                                                       <p className="font-medium dark:text-white">{incident.title}</p>
                                                   </div>
                                                   <p className="mt-0.5 text-sm text-aliant-grey dark:text-gray-400">
                                                       Inició el {new Date(incident.date).toLocaleString()}
                                                   </p>
                                               </div>
                                               <div className="mt-2 space-y-2">
                                                    {incident.updates.map(update => (
                                                        <div key={update.timestamp} className="text-sm text-aliant-grey dark:text-gray-300">
                                                            <span className={`font-semibold ${statusInfo[update.status].color}`}>[{update.status}]</span> {update.description}
                                                            <span className="text-xs text-gray-400 ml-2">({new Date(update.timestamp).toLocaleTimeString()})</span>
                                                        </div>
                                                    ))}
                                                    {incident.resolvedDate && (
                                                        <div className="text-sm text-aliant-grey dark:text-gray-300">
                                                             <span className="font-semibold text-aliant-turquoise">[Resuelto]</span>
                                                             <span className="text-xs text-gray-400 ml-2">({new Date(incident.resolvedDate).toLocaleString()})</span>
                                                        </div>
                                                    )}
                                               </div>
                                           </div>
                                       </div>
                                   </div>
                               </li>
                           ))}
                        </ul>
                    </div>
                 ) : (
                    <div className="bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                        <EmptyState
                            icon={<ShieldCheckIcon className="h-10 w-10 text-aliant-turquoise" />}
                            title="Sin incidentes recientes"
                            message="No se han reportado incidentes en el pasado reciente. ¡Todo está funcionando correctamente!"
                        />
                    </div>
                 )}
            </div>

        </div>
    );
};

export default StatusPage;
