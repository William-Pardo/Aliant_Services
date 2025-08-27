
import React from 'react';
import type { FunnelStep } from '../types';

interface FunnelChartProps {
    data: FunnelStep[];
}

const FunnelChart: React.FC<FunnelChartProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <p>No hay datos de embudo disponibles.</p>;
    }
    
    const maxValue = data[0].value;
    
    return (
        <div className="space-y-1">
            {data.map((step, index) => {
                const percentage = (step.value / maxValue) * 100;
                const prevPercentage = index > 0 ? (data[index - 1].value / maxValue) * 100 : 100;
                const dropOff = index > 0 ? data[index - 1].value - step.value : 0;
                const dropOffPercent = index > 0 ? (dropOff / data[index - 1].value) * 100 : 0;

                return (
                    <div key={step.name}>
                        <div className="flex justify-between items-center text-sm mb-1">
                             <span className="font-medium text-aliant-blue dark:text-gray-200">{step.name}</span>
                             <span className="font-semibold text-aliant-blue dark:text-white">{step.value.toLocaleString()}</span>
                        </div>
                        <div className="h-8 w-full bg-gray-200 dark:bg-aliant-blue-dark rounded-sm flex items-center" title={`${percentage.toFixed(1)}% de conversión total`}>
                            <div 
                                className={`h-full ${step.color} rounded-sm transition-all duration-500`}
                                style={{ width: `${percentage}%`}}
                            />
                        </div>
                        {index > 0 && (
                             <div className="text-xs text-right text-aliant-coral mt-0.5">
                                 &#x21B3; Caída: {dropOff.toLocaleString()} ({dropOffPercent.toFixed(1)}%)
                             </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default FunnelChart;
