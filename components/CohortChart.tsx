
import React from 'react';
import type { CohortData } from '../types';

interface CohortChartProps {
    data: CohortData[];
}

const CohortChart: React.FC<CohortChartProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <p>No hay datos de cohorte disponibles.</p>;
    }
    
    const getCellColor = (value: number | null) => {
        if (value === null) return 'bg-gray-100 dark:bg-aliant-blue-dark';
        if (value >= 90) return 'bg-aliant-turquoise';
        if (value >= 75) return 'bg-teal-500';
        if (value >= 60) return 'bg-teal-400';
        if (value >= 40) return 'bg-yellow-400';
        if (value >= 20) return 'bg-orange-400';
        return 'bg-aliant-coral';
    };
    
    const maxWeeks = Math.max(...data.map(d => d.retention.length));

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-center">
                <thead>
                    <tr className="text-xs text-aliant-grey dark:text-gray-400">
                        <th className="py-2 px-1 font-normal text-left">Cohorte</th>
                        <th className="py-2 px-1 font-normal">Usuarios</th>
                        {[...Array(maxWeeks).keys()].map(week => (
                            <th key={week} className="py-2 px-1 font-normal">Semana {week}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="text-white">
                    {data.map((cohort) => (
                        <tr key={cohort.cohortName}>
                            <td className="py-2 px-1 text-left text-aliant-blue dark:text-gray-300">{cohort.cohortName}</td>
                            <td className="py-2 px-1 text-aliant-grey dark:text-gray-400">{cohort.totalUsers}</td>
                            {cohort.retention.map((value, index) => (
                                <td key={index} className={`py-2 px-1 rounded ${getCellColor(value)}`}>
                                    {value !== null ? `${value}%` : ''}
                                </td>
                            ))}
                             {[...Array(maxWeeks - cohort.retention.length).keys()].map(i => (
                                <td key={`empty-${i}`} className="py-2 px-1"></td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default CohortChart;
