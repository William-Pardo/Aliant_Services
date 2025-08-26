
import type { ProductMetrics, CohortData, FunnelStep } from '../types';

export const getProductMetrics = async (): Promise<ProductMetrics> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                dau: 1254,
                mau: 8345,
                churnRate: 2.3,
                newSignups: 45,
            });
        }, 500);
    });
};

export const getCohortData = async (): Promise<CohortData[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([
                { cohortName: 'Semana del 22 Jul', totalUsers: 120, retention: [100, 75, 68, 60, 55, 52, null, null] },
                { cohortName: 'Semana del 29 Jul', totalUsers: 145, retention: [100, 81, 72, 65, 61, null, null, null] },
                { cohortName: 'Semana del 5 Ago', totalUsers: 130, retention: [100, 85, 78, 70, null, null, null, null] },
                { cohortName: 'Semana del 12 Ago', totalUsers: 152, retention: [100, 88, 81, null, null, null, null, null] },
                { cohortName: 'Semana del 19 Ago', totalUsers: 160, retention: [100, 91, null, null, null, null, null, null] },
                { cohortName: 'Semana del 26 Ago', totalUsers: 148, retention: [100, null, null, null, null, null, null, null] },
            ]);
        }, 800);
    });
};

export const getFeatureAdoptionFunnel = async (): Promise<FunnelStep[]> => {
     return new Promise(resolve => {
        setTimeout(() => {
            resolve([
                { name: 'Crear Cuenta', value: 100, color: 'bg-guild-teal' },
                { name: 'Añadir 1er Cliente', value: 85, color: 'bg-teal-500' },
                { name: 'Registrar 1er Costo', value: 65, color: 'bg-yellow-500' },
                { name: 'Enviar 1ra Notificación', value: 50, color: 'bg-orange-500' },
                { name: 'Crear 1er Referido', value: 25, color: 'bg-red-500' },
            ]);
        }, 600);
    });
};
