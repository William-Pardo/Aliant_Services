
import React from 'react';
import { NavLink } from 'react-router-dom';
import { HomeIcon, ChartBarIcon, ShieldCheckIcon, CogIcon, XMarkIcon, ShareIcon } from './icons/Icons';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
    
  const linkClasses = "flex items-center px-4 py-2 text-aliant-blue dark:text-aliant-grey-light hover:bg-aliant-coral/10 dark:hover:bg-aliant-coral/20 rounded-md transition-colors";
  const activeLinkClasses = "bg-aliant-coral/10 text-aliant-coral font-semibold dark:bg-aliant-coral/20 dark:text-white";

  const getCombinedClass = ({ isActive }: { isActive: boolean }) => 
    `${linkClasses} ${isActive ? activeLinkClasses : ''}`;

  return (
    <>
      {/* Mobile overlay */}
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-64 bg-aliant-grey-light dark:bg-aliant-blue transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 transition-transform duration-200 ease-in-out z-30`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-aliant-blue-dark">
           <span className="text-2xl font-bold text-aliant-blue dark:text-white">Aliant<span className="text-aliant-coral">.</span></span>
           <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-600 dark:text-gray-300">
                <XMarkIcon className="h-6 w-6" />
           </button>
        </div>
        <nav className="p-4 space-y-2">
          <NavLink to="/" end className={getCombinedClass}>
            <HomeIcon className="h-5 w-5 mr-3" />
            Dashboard
          </NavLink>
          <NavLink to="/analytics" end className={getCombinedClass}>
            <ChartBarIcon className="h-5 w-5 mr-3" />
            Analíticas
          </NavLink>
           <NavLink to="/referrals" className={getCombinedClass}>
            <ShareIcon className="h-5 w-5 mr-3" />
            Referidos
          </NavLink>
          <NavLink to="/status" end className={getCombinedClass}>
            <ShieldCheckIcon className="h-5 w-5 mr-3" />
            Estado del Sistema
          </NavLink>
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200 dark:border-aliant-blue-dark">
            {isAdmin && (
              <NavLink to="/settings" className={getCombinedClass}>
                  <CogIcon className="h-5 w-5 mr-3" />
                  Configuración
              </NavLink>
            )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
