
import React from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useReferrals } from '../context/ReferralContext';
import { HomeIcon, ChevronRightIcon } from './icons/Icons';

const breadcrumbNameMap: { [key: string]: string } = {
  'analytics': 'Analíticas',
  'referrals': 'Referidos',
  'status': 'Estado del Sistema',
  'settings': 'Configuración',
  'client': 'Clientes',
};

const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const { clientId, referralId } = useParams<{ clientId: string; referralId: string; }>();
  const { allClients } = useData();
  const { referrals } = useReferrals();

  const pathnames = location.pathname.split('/').filter(x => x);

  // Don't show breadcrumbs on the root dashboard page
  if (pathnames.length === 0) {
    return null;
  }
  
  let breadcrumbPath = '';

  const getDynamicName = (segment: string) => {
    if (clientId && segment === clientId) {
        return allClients.find(c => c.id === clientId)?.name || 'Detalle del Cliente';
    }
    if (referralId && segment === referralId) {
        return referrals.find(r => r.id === referralId)?.name || 'Detalle del Referido';
    }
    return breadcrumbNameMap[segment] || segment;
  };

  return (
    <nav className="flex mb-5" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-2">
        <li className="inline-flex items-center">
          <Link to="/" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-aliant-coral dark:text-gray-400 dark:hover:text-white">
            <HomeIcon className="w-4 h-4 mr-2" />
            Dashboard
          </Link>
        </li>
        {pathnames.map((value, index) => {
          breadcrumbPath += `/${value}`;
          const isLast = index === pathnames.length - 1;
          const name = getDynamicName(value);
          
          // Don't show the 'client' part of the path, just the client's name
          if (value === 'client') {
            return null;
          }

          return (
            <li key={breadcrumbPath}>
              <div className="flex items-center">
                <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                {isLast ? (
                  <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2 dark:text-gray-400">{name}</span>
                ) : (
                  <Link to={breadcrumbPath} className="ml-1 text-sm font-medium text-gray-700 hover:text-aliant-coral md:ml-2 dark:text-gray-400 dark:hover:text-white">
                    {name}
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
