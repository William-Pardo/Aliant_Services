import React, { useState, useEffect } from 'react';
import StatCard from '../../components/StatCard';
import Spinner from '../../components/Spinner';
import CohortChart from '../../components/CohortChart';
import FunnelChart from '../../components/FunnelChart';
import { UsersIcon, UserPlusIcon, ArrowTrendingDownIcon } from '../../components/icons/Icons';
import { getProductMetrics, getCohortData, getFeatureAdoptionFunnel } from '../../services/productAnalyticsService';
import type { ProductMetrics, CohortData, FunnelStep } from '../../types';

const ProductTab: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [metrics, setMetrics] = useState<ProductMetrics | null>(null);
    const [cohortData, setCohortData] = useState<CohortData[]>([]);
    const [funnelData, setFunnelData] = useState<FunnelStep[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [metricsData, cohortData, funnelData] = await Promise.all([
                    getProductMetrics(),
                    getCohortData(),
                    getFeatureAdoptionFunnel(),
                ]);
                setMetrics(metricsData);
                setCohortData(cohortData);
                setFunnelData(funnelData);
            } catch (error) {
                console.error("Failed to fetch product analytics:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Spinner /></div>
    }

    if (!metrics) {
        return <p>No se pudieron cargar las métricas del producto.</p>
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Usuarios Activos (DAU/MAU)" value={`${metrics.dau} / ${metrics.mau}`} icon={<UsersIcon className="h-6 w-6 text-aliant-turquoise" />} iconBgClass="bg-aliant-turquoise/10 dark:bg-aliant-turquoise/20" />
                <StatCard title="Nuevos Usuarios (Últ. 24h)" value={String(metrics.newSignups)} icon={<UserPlusIcon className="h-6 w-6 text-aliant-blue dark:text-orange-500" />} iconBgClass="bg-blue-100 dark:bg-orange-500/20" />
                <StatCard title="Tasa de Abandono (Churn)" value={`${metrics.churnRate}%`} icon={<ArrowTrendingDownIcon className="h-6 w-6 text-aliant-coral" />} iconBgClass="bg-aliant-coral/10 dark:bg-aliant-coral/20" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
                     <h3 className="text-xl font-semibold mb-4">Retención de Usuarios por Cohorte</h3>
                     <CohortChart data={cohortData} />
                </div>
                <div className="bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
                    <h3 className="text-xl font-semibold mb-4">Adopción de Funcionalidades</h3>
                    <FunnelChart data={funnelData} />
                </div>
            </div>
        </div>
    );
};

export default ProductTab;
