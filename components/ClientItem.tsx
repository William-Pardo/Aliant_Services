
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Client, ClientStatus } from '../types';
import { EllipsisVerticalIcon, PencilIcon } from './icons/Icons';
import useOnClickOutside from '../hooks/useOnClickOutside';
import Modal from './Modal';
import ClientForm from './ClientForm';
import { useAuth } from '../context/AuthContext';

interface ClientItemProps {
  client: Client;
}

export const statusColors: { [key in ClientStatus]: string } = {
  [ClientStatus.Active]: 'bg-aliant-turquoise/20 text-aliant-turquoise dark:bg-aliant-turquoise/30 dark:text-white',
  [ClientStatus.Pending]: 'bg-orange-400/20 text-orange-500 dark:bg-orange-400/30 dark:text-white',
  [ClientStatus.Inactive]: 'bg-gray-100 text-aliant-grey dark:bg-gray-700 dark:text-gray-300',
  [ClientStatus.Overdue]: 'bg-aliant-coral/20 text-aliant-coral dark:bg-aliant-coral/30 dark:text-white',
};

const ClientItem: React.FC<ClientItemProps> = ({ client }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  useOnClickOutside(menuRef, () => setIsMenuOpen(false));

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement>) => {
    // Navigate only if not clicking on the menu button
    if (!(e.target instanceof Element && e.target.closest('.action-menu-button'))) {
        navigate(`/client/${client.id}`);
    }
  };


  return (
    <>
      <tr onClick={handleRowClick} className="hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors duration-200">
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center">
            <div className="flex-shrink-0 h-10 w-10 bg-gray-200 dark:bg-aliant-blue-dark rounded-full flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold">
              {client.name.charAt(0)}
            </div>
            <div className="ml-4">
              <div className="text-sm font-medium dark:text-white">{client.name}</div>
              <div className="text-sm text-aliant-grey dark:text-gray-400">{client.email}</div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[client.status]}`}>
            {client.status}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-aliant-grey dark:text-gray-400">
          {new Date(client.nextPaymentDate).toLocaleDateString()}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
          {isAdmin && (
            <div className="relative inline-block text-left" ref={menuRef}>
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="action-menu-button inline-flex items-center p-2 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 focus:ring-aliant-coral">
                <EllipsisVerticalIcon className="h-5 w-5" />
              </button>
              {isMenuOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-aliant-grey-light dark:bg-aliant-blue ring-1 ring-black ring-opacity-5 focus:outline-none z-10 animate-scaleInTopRight">
                  <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                    <a href="#" onClick={(e) => { e.preventDefault(); setIsEditModalOpen(true); setIsMenuOpen(false); }} className="flex items-center px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark" role="menuitem">
                      <PencilIcon className="mr-3 h-5 w-5" />
                      <span>Editar</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </td>
      </tr>
      <Modal title="Editar Cliente" isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)}>
        <ClientForm clientToEdit={client} onFinished={() => setIsEditModalOpen(false)} />
      </Modal>
    </>
  );
};

export default ClientItem;
