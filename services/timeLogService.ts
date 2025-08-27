
import { TimeLog } from '../types';

// TARIFA FIJA POR HORA
const HOURLY_RATE = 50; // $50 por hora

let mockTimeLogs: TimeLog[] = [
    { id: 'log_1', clientId: 'client_1', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), phase: 'Diseño Inicial', hours: 5, cost: 250 },
    { id: 'log_2', clientId: 'client_1', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), phase: 'Desarrollo Frontend', hours: 8, cost: 400 },
    { id: 'log_3', clientId: 'client_2', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), phase: 'Reunión de Requisitos', hours: 2, cost: 100 },
    { id: 'log_4', clientId: 'client_4', date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(), phase: 'Configuración de Servidor', hours: 10, cost: 500 },
    { id: 'log_5', clientId: 'client_5', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), phase: 'Soporte Técnico Urgente', hours: 3, cost: 150 },
];

export const getTimeLogsByClientId = async (clientId: string): Promise<TimeLog[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const logs = mockTimeLogs.filter(log => log.clientId === clientId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            resolve(logs);
        }, 600);
    });
};

export const getAllTimeLogs = async (): Promise<TimeLog[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([...mockTimeLogs]);
        }, 500);
    });
};

export const addTimeLog = async (logData: { clientId: string; date: string; phase: string; hours: number }): Promise<TimeLog> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const newLog: TimeLog = {
                id: `log_${Date.now()}`,
                clientId: logData.clientId,
                date: new Date(logData.date).toISOString(),
                phase: logData.phase,
                hours: logData.hours,
                cost: logData.hours * HOURLY_RATE,
            };
            mockTimeLogs.unshift(newLog);
            resolve(newLog);
        }, 500);
    });
};
