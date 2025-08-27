
import React from 'react';

const AuditLogs: React.FC = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold dark:text-white mb-6">Auditoría</h1>
      <div className="p-6 bg-white dark:bg-aliant-blue rounded-lg shadow-md mt-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-semibold">Registros de Auditoría</h3>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          El historial de acciones importantes (creación de cliente, cambios de estado, etc.) se mostrará aquí. Esta funcionalidad está pendiente de implementación.
        </p>
        <div className="mt-4 flow-root">
            <ul role="list" className="-mb-8">
                <li>
                    <div className="relative pb-8">
                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-aliant-blue-dark" aria-hidden="true"></span>
                        <div className="relative flex space-x-3">
                            <div><span className="h-8 w-8 rounded-full bg-aliant-coral flex items-center justify-center ring-8 ring-white dark:ring-aliant-blue"><p className="text-white text-sm">AU</p></span></div>
                            <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                <div><p className="text-sm text-gray-500">Admin User creó el cliente <a href="#" className="font-medium dark:text-white">Empresa X</a></p></div>
                                <div className="text-right text-sm whitespace-nowrap text-gray-500"><time>hace 2d</time></div>
                            </div>
                        </div>
                    </div>
                </li>
            </ul>
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;
