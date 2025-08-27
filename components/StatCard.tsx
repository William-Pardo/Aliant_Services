import React from 'react';

interface StatCardProps {
    title: string;
    value: string;
    icon: React.ReactNode;
    iconBgClass: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, iconBgClass }) => (
    <div className="bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md flex items-center border border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <div className={`p-3 rounded-full mr-4 transition-colors ${iconBgClass}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-aliant-grey dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold dark:text-white">{value}</p>
        </div>
    </div>
);

export default StatCard;
