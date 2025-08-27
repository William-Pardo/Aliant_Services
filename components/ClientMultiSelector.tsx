import React, { useState, useMemo, useRef } from 'react';
import type { Client } from '../types';
import { MagnifyingGlassIcon, XMarkIcon } from './icons/Icons';
import useOnClickOutside from '../hooks/useOnClickOutside';

interface ClientMultiSelectorProps {
  allClients: Client[];
  selectedClientIds: string[];
  onChange: (selectedIds: string[]) => void;
}

const ClientMultiSelector: React.FC<ClientMultiSelectorProps> = ({ allClients, selectedClientIds, onChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  useOnClickOutside(containerRef, () => setIsOpen(false));

  const availableClients = useMemo(() => {
    return allClients
      .filter(client => !selectedClientIds.includes(client.id))
      .filter(client => client.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [allClients, selectedClientIds, searchTerm]);

  const selectedClients = useMemo(() => {
    return selectedClientIds.map(id => allClients.find(c => c.id === id)).filter(Boolean) as Client[];
  }, [selectedClientIds, allClients]);

  const handleSelect = (clientId: string) => {
    onChange([...selectedClientIds, clientId]);
    setSearchTerm('');
  };

  const handleDeselect = (clientId: string) => {
    onChange(selectedClientIds.filter(id => id !== clientId));
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="w-full bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white rounded-md border border-gray-300 dark:border-gray-600 shadow-sm p-2 transition-colors">
        <div className="flex flex-wrap gap-2 mb-2 min-h-[24px]">
          {selectedClients.map(client => (
            <span key={client.id} className="flex items-center gap-1.5 bg-aliant-coral/10 text-aliant-coral dark:bg-aliant-coral/20 dark:text-white px-2 py-0.5 rounded-full text-sm font-medium animate-scaleIn">
              {client.name}
              <button
                type="button"
                onClick={() => handleDeselect(client.id)}
                className="text-aliant-coral/70 hover:text-aliant-coral"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </span>
          ))}
        </div>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" />
            </div>
            <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsOpen(true)}
            placeholder="Buscar para añadir cliente..."
            className="w-full pl-9 pr-4 py-1 text-sm bg-gray-100 dark:bg-aliant-blue rounded-md focus:outline-none focus:ring-1 focus:ring-aliant-coral placeholder-aliant-grey dark:placeholder-gray-400 transition-colors"
            />
        </div>
      </div>
      
      {isOpen && (
        <div className="absolute mt-1 w-full bg-aliant-grey-light dark:bg-aliant-blue rounded-md shadow-lg z-10 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 animate-scaleInTopRight">
          {availableClients.length > 0 ? (
            <ul>
              {availableClients.map(client => (
                <li key={client.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(client.id)}
                    className="w-full text-left px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark"
                  >
                    {client.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-2 text-sm text-aliant-grey">
                {searchTerm ? 'No se encontraron clientes.' : 'No hay más clientes para añadir.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ClientMultiSelector;
