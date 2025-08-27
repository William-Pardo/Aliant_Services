
import React, { useState } from 'react';
import { useUsers } from '../context/UserContext';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import UserForm from '../components/UserForm';
import { PlusIcon, UserPlusIcon, KeyIcon, TrashIcon, ClipboardDocumentIcon, ClipboardDocumentCheckIcon } from '../components/icons/Icons';
import type { User } from '../types';
import { useToast } from '../context/ToastContext';

// --- Sub-component: UserRow ---
const UserRow: React.FC<{ user: User }> = ({ user }) => {
    const roleColors: {[key in User['role']]: string} = {
        admin: 'bg-aliant-coral/20 text-aliant-coral dark:bg-aliant-coral/30 dark:text-white',
        consultant: 'bg-aliant-turquoise/20 text-aliant-turquoise dark:bg-aliant-turquoise/30 dark:text-white'
    };
    
    return (
        <tr className="transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-white/5">
            <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-gray-200 dark:bg-aliant-blue-dark rounded-full flex items-center justify-center text-aliant-blue dark:text-gray-300 font-bold">
                        {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email!.charAt(0).toUpperCase()}
                    </div>
                    <div className="ml-4">
                        <div className="text-sm font-medium dark:text-white">{user.displayName || 'Usuario sin nombre'}</div>
                        <div className="text-sm text-aliant-grey dark:text-gray-400">{user.email}</div>
                    </div>
                </div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
                 <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${roleColors[user.role]}`}>
                    {user.role}
                 </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-aliant-grey dark:text-gray-400">
                {/* Future details can go here */}
            </td>
        </tr>
    );
}

// --- Interfaces and Mocks for API Keys ---
interface ApiKey {
  id: string;
  name: string;
  key: string;
  maskedKey: string;
  createdAt: string;
}

const generateApiKey = (): string => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let key = 'ak_';
    for (let i = 0; i < 32; i++) {
        key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return key;
};

// --- Main Settings Component ---
const Settings: React.FC = () => {
    const { users, loading: usersLoading, error: usersError } = useUsers();
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    
    // State for API Key Management
    const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
    const [isApiKeyFormOpen, setIsApiKeyFormOpen] = useState(false);
    const [newlyGeneratedKey, setNewlyGeneratedKey] = useState<ApiKey | null>(null);
    const [keyToRevoke, setKeyToRevoke] = useState<ApiKey | null>(null);
    const { addToast } = useToast();

    const handleCreateApiKey = (name: string) => {
        const key = generateApiKey();
        const newKey: ApiKey = {
            id: `key_${Date.now()}`,
            name,
            key,
            maskedKey: `${key.substring(0, 5)}...${key.substring(key.length - 4)}`,
            createdAt: new Date().toISOString(),
        };
        setApiKeys(prev => [newKey, ...prev]);
        setNewlyGeneratedKey(newKey); // Show the full key in a separate modal
        setIsApiKeyFormOpen(false);
        addToast("API Key generada. Guárdala en un lugar seguro.", "success");
    };

    const handleRevokeApiKey = () => {
        if (!keyToRevoke) return;
        setApiKeys(prev => prev.filter(key => key.id !== keyToRevoke.id));
        addToast(`API Key '${keyToRevoke.name}' ha sido revocada.`, "info");
        setKeyToRevoke(null);
    };

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold dark:text-white">Configuración</h1>
            </div>
            
            <div className="space-y-8">
                {/* User Management Card */}
                <div className="bg-white dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
                    <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark flex justify-between items-center">
                        <h2 className="text-xl font-semibold">Gestión de Usuarios</h2>
                        <button
                            onClick={() => setIsUserModalOpen(true)}
                            className="flex items-center bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <PlusIcon className="h-5 w-5 mr-2" />
                            Añadir Usuario
                        </button>
                    </div>
                    
                    {usersLoading ? (
                        <div className="p-8 flex justify-center items-center"><Spinner /></div>
                    ) : usersError ? (
                        <p className="p-4 text-center text-aliant-coral">{usersError}</p>
                    ) : users.length === 0 ? (
                        <EmptyState
                            icon={<UserPlusIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                            title="Añade tu primer usuario"
                            message="Invita a nuevos miembros a tu equipo para que puedan colaborar en la plataforma."
                            action={
                                <button
                                    onClick={() => setIsUserModalOpen(true)}
                                    className="flex items-center mx-auto bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all"
                                >
                                    <PlusIcon className="h-5 w-5 mr-2" />
                                    Añadir Usuario
                                </button>
                            }
                        />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                                <thead className="bg-gray-50 dark:bg-aliant-blue-dark">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Usuario</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Rol</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-aliant-grey dark:text-gray-300 uppercase tracking-wider">Detalles</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-aliant-blue divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                                    {users.map(user => <UserRow key={user.uid} user={user} />)}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* API Key Management Card */}
                <div className="bg-white dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-lg">
                    <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark flex justify-between items-center">
                        <h2 className="text-xl font-semibold">Gestión de API Keys</h2>
                        <button
                            onClick={() => setIsApiKeyFormOpen(true)}
                            className="flex items-center bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all"
                        >
                            <PlusIcon className="h-5 w-5 mr-2" />
                            Generar Key
                        </button>
                    </div>

                     {apiKeys.length === 0 ? (
                        <EmptyState
                            icon={<KeyIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                            title="Genera tu primera API Key"
                            message="Las API keys te permiten conectar servicios externos y automatizar tareas de forma segura."
                        />
                     ) : (
                        <ul className="divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                            {apiKeys.map(key => (
                                <li key={key.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-white/5">
                                    <div className="flex items-center">
                                        <KeyIcon className="h-6 w-6 text-aliant-turquoise mr-4"/>
                                        <div>
                                            <p className="font-semibold dark:text-white">{key.name}</p>
                                            <p className="text-sm font-mono text-aliant-grey dark:text-gray-400">{key.maskedKey}</p>
                                            <p className="text-xs text-gray-400">Creada: {new Date(key.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setKeyToRevoke(key)} className="text-aliant-coral hover:bg-aliant-coral/10 p-2 rounded-lg transition-colors">
                                        <TrashIcon className="h-5 w-5 mr-1 inline"/>
                                        Revocar
                                    </button>
                                </li>
                            ))}
                        </ul>
                     )}
                </div>
            </div>

            {/* Modals */}
            <Modal title="Añadir Nuevo Usuario" isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)}>
                <UserForm onFinished={() => setIsUserModalOpen(false)} />
            </Modal>
            
            <ApiKeyFormModal
                isOpen={isApiKeyFormOpen}
                onClose={() => setIsApiKeyFormOpen(false)}
                onCreate={handleCreateApiKey}
            />

            {newlyGeneratedKey && (
                <GeneratedApiKeyModal
                    apiKey={newlyGeneratedKey}
                    onClose={() => setNewlyGeneratedKey(null)}
                />
            )}

            {keyToRevoke && (
                <Modal title="Confirmar Revocación" isOpen={!!keyToRevoke} onClose={() => setKeyToRevoke(null)}>
                    <div className="text-center">
                        <p className="dark:text-gray-300 text-lg">¿Estás seguro de que quieres revocar la key <span className="font-bold">{keyToRevoke.name}</span>?</p>
                        <p className="dark:text-gray-400 text-sm mt-2">Esta acción no se puede deshacer y cualquier integración que la use dejará de funcionar.</p>
                        <div className="flex justify-center space-x-4 pt-4 mt-4">
                            <button onClick={() => setKeyToRevoke(null)} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-6 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
                            <button onClick={handleRevokeApiKey} className="bg-aliant-coral text-white px-6 py-2 rounded-md hover:opacity-90">Revocar</button>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    );
};

// --- Helper Components for API Key Modals ---

const ApiKeyFormModal: React.FC<{ isOpen: boolean; onClose: () => void; onCreate: (name: string) => void; }> = ({ isOpen, onClose, onCreate }) => {
    const [name, setName] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        onCreate(name);
        setName('');
    };

    return (
        <Modal title="Generar Nueva API Key" isOpen={isOpen} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="keyName" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Nombre de la Key</label>
                    <input id="keyName" type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Ej: Integración de contabilidad" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring focus:ring-aliant-coral focus:ring-opacity-50 bg-aliant-grey-light dark:bg-aliant-blue text-aliant-blue dark:text-white" />
                    <p className="mt-2 text-xs text-aliant-grey dark:text-gray-400">Dale un nombre descriptivo para recordar dónde la estás usando.</p>
                </div>
                 <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onClose} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
                    <button type="submit" disabled={!name.trim()} className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50">Generar Key</button>
                </div>
            </form>
        </Modal>
    );
};

const GeneratedApiKeyModal: React.FC<{ apiKey: ApiKey; onClose: () => void; }> = ({ apiKey, onClose }) => {
    const [copied, setCopied] = useState(false);
    
    const handleCopy = () => {
        navigator.clipboard.writeText(apiKey.key);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Modal title="Tu Nueva API Key" isOpen={!!apiKey} onClose={onClose}>
            <div className="space-y-4">
                <div className="p-3 bg-yellow-50 dark:bg-yellow-500/10 rounded-lg text-yellow-800 dark:text-yellow-200 text-sm">
                    <p>Copia esta API key y guárdala en un lugar seguro. <span className="font-bold">No podrás verla de nuevo.</span></p>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Key para '{apiKey.name}'</label>
                    <div className="mt-1 flex rounded-md shadow-sm">
                        <input type="text" readOnly value={apiKey.key} className="block w-full flex-1 rounded-none rounded-l-md bg-gray-100 dark:bg-aliant-blue-dark font-mono border-gray-300 dark:border-gray-600 focus:ring-0 sm:text-sm" />
                        <button onClick={handleCopy} className={`relative -ml-px inline-flex items-center space-x-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-r-md ${copied ? 'bg-aliant-turquoise text-white' : 'bg-gray-50 dark:bg-aliant-blue hover:bg-gray-100'}`}>
                           {copied ? <ClipboardDocumentCheckIcon className="h-5 w-5"/> : <ClipboardDocumentIcon className="h-5 w-5"/>}
                           <span>{copied ? 'Copiado' : 'Copiar'}</span>
                        </button>
                    </div>
                </div>
                <div className="text-right pt-4">
                     <button type="button" onClick={onClose} className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90">Cerrar</button>
                </div>
            </div>
        </Modal>
    )
};

export default Settings;
