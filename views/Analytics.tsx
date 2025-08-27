
import React, { useState } from 'react';
import BusinessTab from './analytics/BusinessTab';
import ProductTab from './analytics/ProductTab';

const tabs = [
    { name: 'Finanzas', id: 'business' },
    { name: 'Producto', id: 'product' }
];

const Analytics: React.FC = () => {
    const [activeTab, setActiveTab] = useState('business');

    return (
        <div>
            <div className="sm:flex sm:items-baseline sm:justify-between">
                <h1 className="text-3xl font-bold dark:text-white mb-4 sm:mb-0">Analíticas</h1>
                <div className="border-b border-gray-200 dark:border-aliant-blue-dark">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab.name}
                                onClick={() => setActiveTab(tab.id)}
                                className={`${
                                    activeTab === tab.id
                                    ? 'border-aliant-coral text-aliant-coral'
                                    : 'border-transparent text-aliant-grey hover:text-aliant-blue hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-500'
                                } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors focus:outline-none`}
                            >
                            {tab.name}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            <div className="mt-6">
                {activeTab === 'business' && <BusinessTab />}
                {activeTab === 'product' && <ProductTab />}
            </div>
        </div>
    );
};

export default Analytics;
