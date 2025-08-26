
import type { SystemComponent, Incident } from '../types';
import { SystemStatus } from '../types';
import { ServerStackIcon, CpuChipIcon, GlobeAltIcon } from '../components/icons/Icons';

let mockComponents: SystemComponent[] = [
    { id: 'comp_1', name: 'API de Clientes', status: SystemStatus.Operational, uptime90d: 99.98, icon: ServerStackIcon },
    { id: 'comp_2', name: 'Base de Datos', status: SystemStatus.Operational, uptime90d: 99.99, icon: CpuChipIcon },
    { id: 'comp_3', name: 'Aplicación Frontend', status: SystemStatus.Operational, uptime90d: 100, icon: GlobeAltIcon },
    { id: 'comp_4', name: 'Sistema de Pagos', status: SystemStatus.Degraded, uptime90d: 99.50, icon: ServerStackIcon },
    { id: 'comp_5', name: 'Servicio de Notificaciones', status: SystemStatus.Outage, uptime90d: 98.2, icon: ServerStackIcon },
];

let mockIncidents: Incident[] = [
    {
        id: 'inc_1',
        date: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        title: "Interrupción del Servicio de Notificaciones",
        updates: [
            { timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), status: SystemStatus.Outage, description: "Hemos identificado una interrupción total en el servicio de notificaciones y estamos investigando la causa." },
            { timestamp: new Date(Date.now() - 0.5 * 60 * 60 * 1000).toISOString(), status: SystemStatus.Outage, description: "La causa raíz ha sido identificada. Estamos trabajando en una solución." },
        ]
    },
    {
        id: 'inc_2',
        date: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        resolvedDate: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        title: "Rendimiento Degradado en el Sistema de Pagos",
        updates: [
             { timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), status: SystemStatus.Degraded, description: "Estamos experimentando lentitud en el procesamiento de pagos. La funcionalidad sigue activa pero con retrasos." },
             { timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(), status: SystemStatus.Degraded, description: "Se ha aplicado un parche temporal mientras se investiga la causa." },
             { timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), status: SystemStatus.Operational, description: "El problema ha sido resuelto y el rendimiento ha vuelto a la normalidad." },
        ]
    },
];

export const getSystemStatus = async (): Promise<SystemComponent[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([...mockComponents]);
        }, 400);
    });
};

export const getIncidents = async (): Promise<Incident[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([...mockIncidents]);
        }, 600);
    });
};
