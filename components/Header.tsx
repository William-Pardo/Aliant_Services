import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import ThemeSwitcher from './ThemeSwitcher';
import GlobalSearch from './GlobalSearch';
import { Bars3Icon, UserCircleIcon, ArrowRightOnRectangleIcon, BellIcon } from './icons/Icons';
import useOnClickOutside from '../hooks/useOnClickOutside';
import NotificationPanel from './NotificationPanel';


const Header: React.FC<{ setSidebarOpen: (open: boolean) => void }> = ({ setSidebarOpen }) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { unreadCount, markAllAsRead } = useNotifications();

  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(userMenuRef, () => setUserMenuOpen(false));
  useOnClickOutside(notificationsRef, () => setNotificationsOpen(false));

  const handleNotificationsToggle = () => {
    // If opening the panel and there are unread notifications, mark them as read
    if (!notificationsOpen && unreadCount > 0) {
      markAllAsRead();
    }
    setNotificationsOpen(!notificationsOpen);
  };


  return (
    <header className="flex items-center justify-between px-6 py-4 bg-aliant-grey-light dark:bg-aliant-blue border-b-2 border-gray-100 dark:border-aliant-blue-dark">
      <div className="flex items-center">
        <button onClick={() => setSidebarOpen(true)} className="text-gray-500 focus:outline-none lg:hidden">
          <Bars3Icon className="h-6 w-6" />
        </button>
        <div className="relative mx-4 lg:mx-0">
          <GlobalSearch />
        </div>
      </div>

      <div className="flex items-center">
        {/* Notifications Button */}
        <div className="relative mr-2" ref={notificationsRef}>
            <button
                onClick={handleNotificationsToggle}
                className="relative text-gray-500 dark:text-gray-400 hover:text-aliant-coral dark:hover:text-white p-2 rounded-full transition-colors focus:outline-none"
                aria-label="Ver notificaciones"
            >
                <BellIcon className="h-6 w-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 block h-2.5 w-2.5 rounded-full bg-aliant-coral ring-2 ring-aliant-grey-light dark:ring-aliant-blue">
                        <span className="sr-only">{unreadCount} notificaciones no leídas</span>
                    </span>
                )}
            </button>
            {notificationsOpen && <NotificationPanel onClose={() => setNotificationsOpen(false)} />}
        </div>
        
        <ThemeSwitcher />
        
        <div className="relative ml-2" ref={userMenuRef}>
          <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="relative block h-8 w-8 rounded-full overflow-hidden shadow focus:outline-none">
            <UserCircleIcon className="h-full w-full object-cover text-aliant-grey dark:text-gray-400" />
          </button>
          
          <div className={`absolute right-0 mt-2 w-48 bg-aliant-grey-light dark:bg-aliant-blue rounded-md overflow-hidden shadow-xl z-10 origin-top-right ${userMenuOpen ? 'block animate-scaleInTopRight' : 'hidden'}`}>
            <div className="px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 border-b dark:border-aliant-blue-dark">
              <p className="font-semibold">{user?.displayName || 'Usuario'}</p>
              <p className="text-xs text-aliant-grey dark:text-gray-400 truncate">{user?.email}</p>
            </div>
            <a href="#" onClick={async (e) => { e.preventDefault(); await logout(); }} className="flex items-center w-full px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark">
              <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
              Cerrar Sesión
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
