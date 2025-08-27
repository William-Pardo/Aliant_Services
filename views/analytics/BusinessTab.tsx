

import React, { useState, useEffect, useMemo } from 'react';
import StatCard from '../../components/StatCard';
import Spinner from '../../components/Spinner';
import { CurrencyDollarIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, UserGroupIcon } from '../../components/icons/Icons';
import { useData } from '../../context/DataContext';
import { getAllPayments } from '../../services/paymentService';
import { getAllTimeLogs } from '../../services/timeLogService';
import { getAllPayouts } from '../../services/payoutService';
import type { Payment, TimeLog, Payout } from '../../types';
import { PaymentStatus, PayoutStatus, ClientStatus } from '../../types';
import * as Recharts from 'recharts';

type TimeRange = '30d' | 'this_month' | '3q';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 bg-aliant-grey-light/95 dark:bg-aliant-blue-dark/95 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl">
        <p className="label font-bold text-aliant-blue dark:text-white mb-2">{`${label}`}</p>
        {payload.map((pld: any, index: number) => (
            <p key={index} style={{ color: pld.color || pld.payload.fill }} className="text-sm">
                {`${pld.name}: $${pld.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </p>
        ))}
      </div>
    );
  }
  return null;
};


const BusinessTab: React.FC = () => {
    const [timeRange, setTimeRange] = useState<TimeRange>('30d');
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<{ payments: Payment[], timeLogs: TimeLog[], payouts: Payout[] }>({
        payments: [],
        timeLogs: [],
        payouts: []
    });

    const { clients: allClientsList } = useData();

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [paymentsData, timeLogsData, payoutsData] = await Promise.all([
                    getAllPayments(),
                    getAllTimeLogs(),
                    getAllPayouts()
                ]);
                setData({ payments: paymentsData, timeLogs: timeLogsData, payouts: payoutsData });
            } catch (error) {
                console.error("Failed to load business data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredData = useMemo(() => {
        const now = new Date();
        let startDate = new Date();

        if (timeRange === '30d') {
            startDate.setDate(now.getDate() - 30);
        } else if (timeRange === 'this_month') {
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        } else if (timeRange === '3q') {
            startDate.setMonth(now.getMonth() - 3);
        }
        
        const filterByDate = (item: { date: string } | { clientPaymentDate?: string; payoutDate?: string }) => {
            const itemDateStr = 'date' in item ? item.date : item.payoutDate || item.clientPaymentDate;
            if (!itemDateStr) return false;
            const itemDate = new Date(itemDateStr);
            return itemDate >= startDate && itemDate <= now;
        };
        

        return {
            payments: data.payments.filter(filterByDate),
            timeLogs: data.timeLogs.filter(filterByDate),
            payouts: data.payouts.filter(filterByDate),
        }
    }, [data, timeRange]);

    const stats = useMemo(() => {
        const totalRevenue = filteredData.payments
            .filter(p => p.status === PaymentStatus.Approved)
            .reduce((sum, p) => sum + p.amount, 0);

        const projectCosts = filteredData.timeLogs.reduce((sum, log) => sum + log.cost, 0);
        const referralCosts = filteredData.payouts
            .filter(p => p.status === PayoutStatus.Paid)
            .reduce((sum, p) => sum + p.commissionAmount, 0);
        
        const totalExpenses = projectCosts + referralCosts;
        const netProfit = totalRevenue - totalExpenses;
        
        const activeClients = allClientsList.filter(c => c.status === ClientStatus.Active).length;
        const totalClients = allClientsList.length;
        const retentionRate = totalClients > 0 ? (activeClients / totalClients) * 100 : 0;

        return { totalRevenue, totalExpenses, netProfit, retentionRate, projectCosts, referralCosts };
    }, [filteredData, allClientsList]);

    const monthlyChartData = useMemo(() => {
        const months: { [key: string]: { name: string; ingresos: number; gastos: number; date: Date } } = {};
        
        const processItem = (itemDateStr: string, amount: number, type: 'ingresos' | 'gastos') => {
            if(!itemDateStr) return;
            const itemDate = new Date(itemDateStr);
            const monthKey = `${itemDate.getFullYear()}-${itemDate.getMonth()}`;
    
            if (!months[monthKey]) {
                months[monthKey] = {
                    name: itemDate.toLocaleString('es-MX', { month: 'short', year: '2-digit' }).replace('.',''),
                    ingresos: 0,
                    gastos: 0,
                    date: new Date(itemDate.getFullYear(), itemDate.getMonth(), 1),
                };
            }
            months[monthKey][type] += amount;
        };
    
        filteredData.payments
            .filter(p => p.status === PaymentStatus.Approved)
            .forEach(p => processItem(p.date, p.amount, 'ingresos'));
        
        filteredData.timeLogs.forEach(log => processItem(log.date, log.cost, 'gastos'));
        
        filteredData.payouts
            .filter(p => p.status === PayoutStatus.Paid && p.payoutDate)
            .forEach(p => processItem(p.payoutDate!, p.commissionAmount, 'gastos'));
            
        return Object.values(months).sort((a, b) => a.date.getTime() - b.date.getTime());

    }, [filteredData]);

    const pieData = useMemo(() => [
        { name: 'Costos de Proyectos', value: stats.projectCosts },
        { name: 'Comisiones (Referidos)', value: stats.referralCosts },
    ].filter(d => d.value > 0), [stats.projectCosts, stats.referralCosts]);

    const PIE_COLORS = ['#f59e0b', '#fcd34d']; // Tailwind orange-500, amber-300

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Spinner /></div>
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                 <div className="flex items-center space-x-1 bg-gray-100 dark:bg-aliant-blue rounded-full p-1">
                    <button onClick={() => setTimeRange('30d')} className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 ${timeRange === '30d' ? 'bg-white dark:bg-aliant-blue-dark shadow' : 'hover:bg-gray-200 dark:hover:bg-aliant-blue-dark'}`}>Últimos 30 días</button>
                    <button onClick={() => setTimeRange('this_month')} className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 ${timeRange === 'this_month' ? 'bg-white dark:bg-aliant-blue-dark shadow' : 'hover:bg-gray-200 dark:hover:bg-aliant-blue-dark'}`}>Este Mes</button>
                    <button onClick={() => setTimeRange('3q')} className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 ${timeRange === '3q' ? 'bg-white dark:bg-aliant-blue-dark shadow' : 'hover:bg-gray-200 dark:hover:bg-aliant-blue-dark'}`}>Último Trimestre</button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Ingresos Totales" value={`$${stats.totalRevenue.toLocaleString('en-US')}`} icon={<ArrowTrendingUpIcon className="h-6 w-6 text-aliant-turquoise" />} iconBgClass="bg-aliant-turquoise/10 dark:bg-aliant-turquoise/20" />
                <StatCard title="Gastos Totales" value={`$${stats.totalExpenses.toLocaleString('en-US')}`} icon={<ArrowTrendingDownIcon className="h-6 w-6 text-aliant-coral" />} iconBgClass="bg-aliant-coral/10 dark:bg-aliant-coral/20" />
                <StatCard title="Beneficio Neto" value={`$${stats.netProfit.toLocaleString('en-US')}`} icon={<CurrencyDollarIcon className={`h-6 w-6 ${stats.netProfit >= 0 ? 'text-aliant-turquoise' : 'text-aliant-coral'}`} />} iconBgClass={stats.netProfit >= 0 ? 'bg-aliant-turquoise/10 dark:bg-aliant-turquoise/20' : 'bg-aliant-coral/10 dark:bg-aliant-coral/20'} />
                <StatCard title="Tasa de Clientes Activos" value={`${stats.retentionRate.toFixed(1)}%`} icon={<UserGroupIcon className="h-6 w-6 text-orange-500" />} iconBgClass="bg-orange-500/10 dark:bg-orange-500/20" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                 <div className="lg:col-span-3 p-6 bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
                    <h3 className="text-xl font-semibold mb-6">Ingresos vs. Gastos</h3>
                    <div className="h-80">
                        {monthlyChartData.length > 0 ? (
                            <Recharts.ResponsiveContainer width="100%" height="100%">
                                <Recharts.BarChart data={monthlyChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                    <Recharts.CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.2} />
                                    <Recharts.XAxis dataKey="name" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                                    <Recharts.YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${Number(value) / 1000}k`} />
                                    <Recharts.Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(128, 128, 128, 0.1)' }}/>
                                    <Recharts.Legend wrapperStyle={{fontSize: "14px"}}/>
                                    <Recharts.Bar dataKey="ingresos" name="Ingresos" fill="#1ABC9C" radius={[4, 4, 0, 0]} />
                                    <Recharts.Bar dataKey="gastos" name="Gastos" fill="#FF4C4C" radius={[4, 4, 0, 0]} />
                                </Recharts.BarChart>
                            </Recharts.ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full text-aliant-grey dark:text-gray-400">No hay datos para mostrar en este período.</div>
                        )}
                    </div>
                 </div>
                 <div className="lg:col-span-2 p-6 bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
                    <h3 className="text-xl font-semibold mb-6">Desglose de Gastos</h3>
                     <div className="h-80">
                        {pieData.length > 0 ? (
                            <Recharts.ResponsiveContainer width="100%" height="100%">
                                <Recharts.PieChart>
                                    <Recharts.Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                            const RADIAN = Math.PI / 180;
                                            const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                            const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                            const y = cy + radius * Math.sin(-midAngle * RADIAN);
                                            return (
                                                <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={14} fontWeight="bold">
                                                {`${(percent * 100).toFixed(0)}%`}
                                                </text>
                                            );
                                        }}
                                        outerRadius={120}
                                        fill="#8884d8"
                                        dataKey="value"
                                        nameKey="name"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Recharts.Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Recharts.Pie>
                                    <Recharts.Tooltip content={<CustomTooltip />} />
                                    <Recharts.Legend wrapperStyle={{fontSize: "14px"}}/>
                                </Recharts.PieChart>
                            </Recharts.ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full text-aliant-grey dark:text-gray-400">No hay gastos en este período.</div>
                        )}
                    </div>
                 </div>
            </div>
        </div>
    );
};

export default BusinessTab;
