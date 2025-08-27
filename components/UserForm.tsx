

import React, { useState } from 'react';
import { useUsers } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import Spinner from './Spinner';

interface UserFormProps {
  onFinished: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ onFinished }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { addUser } = useUsers();
  const { addToast } = useToast();

  const validateEmail = (email: string) => {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      const errorMessage = 'Por favor, introduce un correo electrónico válido.';
      setError(errorMessage);
      addToast(errorMessage, 'warning');
      return;
    }
    
    setLoading(true);
    try {
      await addUser(email);
      addToast('Usuario añadido correctamente. Se le ha asignado el rol de Consultor.', 'success');
      onFinished();
    } catch (err: any) {
      const errorMessage = err.message || 'Ocurrió un error al añadir el usuario.';
      setError(errorMessage);
      addToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const baseInputClasses = "mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring focus:ring-aliant-coral focus:ring-opacity-50 sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue text-aliant-blue dark:text-white placeholder-aliant-grey dark:placeholder-gray-400 transition-colors duration-200";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Email del Nuevo Usuario</label>
        <input type="email" name="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={baseInputClasses} placeholder="usuario@ejemplo.com"/>
        <p className="mt-2 text-sm text-aliant-grey dark:text-gray-400">El nuevo usuario será creado con el rol de <span className="font-semibold">'Consultor'</span> y podrá acceder a la plataforma.</p>
      </div>
      {error && <p className="text-aliant-coral text-sm">{error}</p>}
      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onFinished} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
        <button type="submit" disabled={loading} className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50 flex items-center justify-center min-w-[130px] transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
          {loading ? <Spinner size="sm" /> : 'Añadir Usuario'}
        </button>
      </div>
    </form>
  );
};

export default UserForm;
