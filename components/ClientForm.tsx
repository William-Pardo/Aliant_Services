import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Client, ClientStatus } from '../types';
import { useToast } from '../context/ToastContext';

interface ClientFormProps {
  clientToEdit?: Client;
  onFinished: () => void;
}

const ClientForm: React.FC<ClientFormProps> = ({ clientToEdit, onFinished }) => {
    const getDayFromDate = (isoDate?: string): string => {
        if (!isoDate) return '';
        const date = new Date(isoDate);
        // Adjust for timezone differences by using UTC day
        return String(date.getUTCDate());
    };
    
  const [formData, setFormData] = useState({
    name: clientToEdit?.name || '',
    contactPerson: clientToEdit?.contactPerson || '',
    email: clientToEdit?.email || '',
    phone: clientToEdit?.phone || '',
    status: clientToEdit?.status || ClientStatus.Pending,
    billingDay: getDayFromDate(clientToEdit?.nextPaymentDate),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { addClient, updateClient } = useData();
  const { addToast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const baseInputClasses = "mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring focus:ring-aliant-coral focus:ring-opacity-50 sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white placeholder-aliant-grey dark:placeholder-gray-400 transition-colors duration-200";

  const getNextPaymentDate = (day: number): string => {
    if (day < 1 || day > 31) {
        day = 1; // Default to 1 if invalid
    }
    const today = new Date();
    let paymentDate = new Date(today.getFullYear(), today.getMonth(), day);
    
    if (paymentDate.getDate() !== day) {
        paymentDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    }
    
    // If the calculated date is in the past (or today), set it for the next month
    if (paymentDate <= today) {
        paymentDate.setMonth(paymentDate.getMonth() + 1);
         if (paymentDate.getDate() !== day) {
            paymentDate = new Date(paymentDate.getFullYear(), paymentDate.getMonth() + 1, 0);
        }
    }

    return paymentDate.toISOString();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { billingDay, ...restOfData } = formData;
      const clientData = {
          ...restOfData,
          nextPaymentDate: getNextPaymentDate(Number(billingDay))
      };
      
      if (clientToEdit) {
        await updateClient({ ...clientToEdit, ...clientData });
        addToast('Cliente actualizado correctamente.', 'success');
      } else {
        await addClient(clientData);
        addToast('Cliente añadido correctamente.', 'success');
      }
      onFinished();
    } catch (err: any) {
      const errorMessage = err.message || 'Ocurrió un error';
      setError(errorMessage);
      addToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Nombre de la Empresa</label>
          <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className={baseInputClasses} />
        </div>
        <div>
          <label htmlFor="contactPerson" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Persona de Contacto</label>
          <input type="text" name="contactPerson" id="contactPerson" value={formData.contactPerson} onChange={handleChange} required className={baseInputClasses} />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Email</label>
          <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className={baseInputClasses} />
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Teléfono</label>
          <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} className={baseInputClasses} />
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Estado</label>
          <select name="status" id="status" value={formData.status} onChange={handleChange} className={baseInputClasses}>
            {Object.values(ClientStatus).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
        <div>
            <label htmlFor="billingDay" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Día de Cobro Mensual</label>
            <input
                type="number"
                name="billingDay"
                id="billingDay"
                value={formData.billingDay}
                onChange={handleChange}
                required
                min="1"
                max="31"
                placeholder="Ej: 15"
                className={baseInputClasses}
            />
        </div>
      </div>
      {error && <p className="text-aliant-coral text-sm">{error}</p>}
      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onFinished} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
        <button type="submit" disabled={loading} className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
          {loading ? 'Guardando...' : 'Guardar Cliente'}
        </button>
      </div>
    </form>
  );
};

export default ClientForm;
