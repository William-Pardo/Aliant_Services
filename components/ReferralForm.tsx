import React, { useState, useCallback } from 'react';
import type { Referral } from '../types';
import { CommissionType } from '../types';
import { useData } from '../context/DataContext';
import { useReferrals } from '../context/ReferralContext';
import Spinner from './Spinner';
import ClientMultiSelector from './ClientMultiSelector';
import { useToast } from '../context/ToastContext';

interface ReferralFormProps {
  referralToEdit?: Referral;
  onFinished: () => void;
}

const ReferralForm: React.FC<ReferralFormProps> = ({ referralToEdit, onFinished }) => {
  const [formData, setFormData] = useState({
    name: referralToEdit?.name || '',
    email: referralToEdit?.email || '',
    phone: referralToEdit?.phone || '',
    commissionType: referralToEdit?.commissionType || CommissionType.Percentage,
    commissionValue: referralToEdit?.commissionValue || '',
    linkedClientIds: referralToEdit?.linkedClientIds || [],
    periodIsUnlimited: referralToEdit?.periodIsUnlimited ?? true,
    commissionStartDate: referralToEdit?.commissionStartDate ? referralToEdit.commissionStartDate.split('T')[0] : new Date().toISOString().split('T')[0],
    commissionEndDate: referralToEdit?.commissionEndDate ? referralToEdit.commissionEndDate.split('T')[0] : '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({
    email: '',
    phone: '',
  });
  const { addReferral, updateReferral } = useReferrals();
  const { allClients } = useData();
  const { addToast } = useToast();

  const validateField = useCallback((name: string, value: string): boolean => {
    let hasError = false;
    switch (name) {
      case 'email':
        const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
        if (value && !emailRegex.test(value)) {
          setValidationErrors(prev => ({ ...prev, email: 'Por favor, introduce un formato de correo válido.' }));
          hasError = true;
        } else {
          setValidationErrors(prev => ({ ...prev, email: '' }));
        }
        break;
      case 'phone':
        const phoneRegex = /^\+\d{10,15}$/;
        if (value && !phoneRegex.test(value)) {
          setValidationErrors(prev => ({ ...prev, phone: 'Formato inválido. Usa formato internacional (ej: +521234567890).' }));
          hasError = true;
        } else {
          setValidationErrors(prev => ({ ...prev, phone: '' }));
        }
        break;
    }
    return hasError;
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({...prev, [name]: checked }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'email' || name === 'phone') {
            validateField(name, value);
        }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailHasError = validateField('email', formData.email);
    const phoneHasError = validateField('phone', formData.phone);

    if (emailHasError || phoneHasError) {
        const validationMessage = "Por favor, corrige los errores en el formulario.";
        setError(validationMessage);
        addToast(validationMessage, 'warning');
        return;
    }

    setLoading(true);
    try {
      const dataToSave = {
          ...formData,
          commissionValue: Number(formData.commissionValue),
          commissionStartDate: new Date(formData.commissionStartDate).toISOString(),
          commissionEndDate: !formData.periodIsUnlimited && formData.commissionEndDate ? new Date(formData.commissionEndDate).toISOString() : undefined,
      };

      if (referralToEdit) {
        await updateReferral({ ...referralToEdit, ...dataToSave });
        addToast('Referido actualizado correctamente.', 'success');
      } else {
        await addReferral(dataToSave);
        addToast('Referido añadido correctamente.', 'success');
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
  
  const inputFieldClasses = "block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-2 focus:ring-aliant-coral/50 sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white placeholder-aliant-grey dark:placeholder-gray-400 transition-colors duration-200";
  const hasValidationErrors = Object.values(validationErrors).some(Boolean);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div className="md:col-span-2">
            <label htmlFor="name" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Nombre del Referido</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required className={`mt-1 ${inputFieldClasses}`} />
        </div>
        <div>
            <label htmlFor="email" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required className={`mt-1 ${inputFieldClasses}`} />
            {validationErrors.email && <p className="text-xs text-aliant-coral mt-1">{validationErrors.email}</p>}
        </div>
        <div>
            <label htmlFor="phone" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Teléfono (WhatsApp)</label>
            <input type="text" name="phone" value={formData.phone} required placeholder="+521234567890" onChange={handleChange} className={`mt-1 ${inputFieldClasses}`} />
            {validationErrors.phone && <p className="text-xs text-aliant-coral mt-1">{validationErrors.phone}</p>}
        </div>

        <div>
          <label htmlFor="commissionType" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Tipo de Comisión</label>
          <select name="commissionType" value={formData.commissionType} onChange={handleChange} className={`mt-1 ${inputFieldClasses}`}>
            {Object.values(CommissionType).map(type => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="commissionValue" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Valor ({formData.commissionType === CommissionType.Percentage ? '%' : '$'})</label>
          <input type="number" name="commissionValue" value={formData.commissionValue} onChange={handleChange} required min="0" step="any" className={`mt-1 ${inputFieldClasses}`} />
        </div>

        <div className="md:col-span-2">
            <label htmlFor="linkedClientIds" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Clientes Vinculados</label>
             <ClientMultiSelector
                allClients={allClients}
                selectedClientIds={formData.linkedClientIds}
                onChange={(selectedIds) => setFormData(prev => ({ ...prev, linkedClientIds: selectedIds }))}
            />
        </div>

        <div className="md:col-span-2 space-y-4 p-4 bg-gray-50 dark:bg-aliant-blue-dark rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
                <input id="periodIsUnlimited" name="periodIsUnlimited" type="checkbox" checked={formData.periodIsUnlimited} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-aliant-coral focus:ring-aliant-coral" />
                <label htmlFor="periodIsUnlimited" className="ml-3 block text-sm font-medium text-aliant-blue dark:text-gray-300">Período de Comisión Ilimitado</label>
            </div>
            <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 transition-opacity ${formData.periodIsUnlimited ? 'opacity-50' : 'opacity-100'}`}>
                <div>
                    <label htmlFor="commissionStartDate" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Fecha de Inicio</label>
                    <input type="date" name="commissionStartDate" value={formData.commissionStartDate} onChange={handleChange} required className={`mt-1 ${inputFieldClasses}`} />
                </div>
                 <div>
                    <label htmlFor="commissionEndDate" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Fecha de Fin</label>
                    <input type="date" name="commissionEndDate" value={formData.commissionEndDate} onChange={handleChange} required={!formData.periodIsUnlimited} disabled={formData.periodIsUnlimited} className={`mt-1 ${inputFieldClasses}`} />
                </div>
            </div>
        </div>
      </div>
      {error && <p className="text-aliant-coral text-sm mt-4 p-2 bg-red-50 dark:bg-red-500/10 rounded-md">{error}</p>}
      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onFinished} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
        <button type="submit" disabled={loading || hasValidationErrors} className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[130px] transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
          {loading ? <Spinner size="sm" /> : 'Guardar Referido'}
        </button>
      </div>
    </form>
  );
};

export default ReferralForm;
