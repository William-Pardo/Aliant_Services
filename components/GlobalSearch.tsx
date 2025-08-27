
import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import useOnClickOutside from '../hooks/useOnClickOutside';
import { MagnifyingGlassIcon } from './icons/Icons';

const GlobalSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isActive, setIsActive] = useState(false);
  const { allClients } = useData();
  const navigate = useNavigate();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  useOnClickOutside(searchContainerRef, () => {
    setIsActive(false);
  });

  const results = query
    ? allClients.filter(client =>
        client.name.toLowerCase().includes(query.toLowerCase())
      )
    : [];
    
  const handleSelectClient = (clientId: string) => {
    navigate(`/client/${clientId}`);
    setQuery('');
    setIsActive(false);
  }

  return (
    <div className="relative w-64" ref={searchContainerRef}>
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
        </div>
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        onFocus={() => setIsActive(true)}
        placeholder="Buscar cliente..."
        className="w-full py-2 pl-10 pr-4 text-sm bg-gray-100 dark:bg-aliant-blue-dark rounded-full focus:outline-none focus:ring-2 focus:ring-aliant-coral/50 placeholder-aliant-grey dark:placeholder-gray-400 transition-colors"
      />
      {isActive && query && (
        <div className="absolute mt-2 w-full bg-aliant-grey-light dark:bg-aliant-blue rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-700 animate-scaleInTopRight">
          {results.length > 0 ? (
            <ul className="divide-y dark:divide-aliant-blue-dark">
              {results.slice(0, 5).map(client => (
                <li key={client.id}>
                   <button 
                     onClick={() => handleSelectClient(client.id)}
                     className="w-full text-left p-3 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark cursor-pointer text-sm"
                    >
                    {client.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-3 text-sm text-aliant-grey">No se encontraron resultados.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
