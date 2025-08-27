import React, { useState } from 'react';
import type { Referral } from '../../types';
import { useData } from '../../context/DataContext';
import { useReferrals } from '../../context/ReferralContext';
import { CommissionType } from '../../types';
import { PencilIcon, CheckIcon, XMarkIcon } from '../../components/icons/Icons';
import Spinner from '../../components/Spinner';
import ClientMultiSelector from '../../components/ClientMultiSelector';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

const inputClasses = "mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-2 focus:ring-aliant-coral/50 sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white placeholder-aliant-grey dark:placeholder-gray-400 transition-colors duration-200";

const ReferralSummaryTab: React.FC<{ referral: Referral }> = ({ referral }) => {
  const { allClients } = useData();
  const { updateReferral } = useReferrals();
  const { addToast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  
  const [activeEdit, setActiveEdit] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleEditClick = (field: keyof Referral, value: any) => {
    setActiveEdit(field);
    if (field === 'linkedClientIds') {
        setEditValue(value || []);
    } else {
        setEditValue(value);
    }
  };

  const handleCancel = () => {
    setActiveEdit(null);
    setEditValue(null);
  };

  const handleSave = async (field: keyof Referral) => {
    if (editValue === null || (Array.isArray(editValue) && editValue.length === 0 && referral.linkedClientIds.length === 0) ) {
        handleCancel();
        return;
    }
    
    setIsSaving(true);
    let valueToSave = editValue;

    if (field === "commissionValue") {
        valueToSave = Number(valueToSave);
    }

    if (field === 'commissionStartDate' || field === 'commissionEndDate') {
        const dateValue = editValue as string;
        
        // Handle empty/cleared optional end date
        if (field === 'commissionEndDate' && !dateValue) {
            valueToSave = undefined;
        } 
        // Handle non-empty dates
        else if (dateValue) {
            const date = new Date(dateValue);
            if (isNaN(date.getTime())) {
                console.error(`Invalid date value provided for ${field}:`, dateValue);
                setIsSaving(false);
                return;
            }
            valueToSave = date.toISOString();
        } 
        // Handle required start date being empty
        else if (field === 'commissionStartDate' && !dateValue) {
            console.error('Start date cannot be empty.');
            setIsSaving(false);
            return;
        }
    }

    try {
        await updateReferral({ ...referral, [field]: valueToSave });
        addToast('Dato del referido actualizado.', 'success');
    } catch (error: any) {
        addToast(error.message || 'Error al actualizar.', 'error');
        console.error("Failed to update referral:", error);
    } finally {
        setIsSaving(false);
        handleCancel();
    }
  };


  const renderField = (field: keyof Referral, label: string) => {
    const isEditing = activeEdit === field;
    const currentValue = referral[field];
    
    let displayValue: React.ReactNode;
    switch(field) {
        case 'commissionType':
            displayValue = currentValue;
            break;
        case 'commissionValue':
            displayValue = referral.commissionType === CommissionType.Percentage ? `${currentValue}%` : `$${Number(currentValue).toLocaleString('en-US')}`;
            break;
        case 'periodIsUnlimited':
            displayValue = (currentValue) ? "Ilimitado" : "Período Fijo";
            break;
        case 'commissionStartDate':
        case 'commissionEndDate':
            displayValue = currentValue ? new Date(currentValue as string).toLocaleDateString() : 'N/A';
            break;
        case 'linkedClientIds':
            const names = (currentValue as string[]).map(id => allClients.find(c => c.id === id)?.name || 'Desconocido').join(', ');
            displayValue = names || "Ninguno";
            break;
        case 'creationDate':
             displayValue = new Date(currentValue as string).toLocaleDateString();
             break;
        default:
            displayValue = currentValue as string;
    }

    const editControls = (
      <div className="flex items-center space-x-2">
        {isSaving ? <Spinner size="sm" /> :
        <>
        <button onClick={() => handleSave(field)} className="text-aliant-turquoise p-1 rounded-full hover:bg-aliant-turquoise/10 transition-colors"><CheckIcon className="h-5 w-5"/></button>
        <button onClick={handleCancel} className="text-gray-500 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"><XMarkIcon className="h-5 w-5"/></button>
        </>
        }
      </div>
    );
    
    let editInput: React.ReactNode;
    switch(field) {
        case 'name':
             editInput = <input type="text" name={field} value={editValue as string} onChange={(e) => setEditValue(e.target.value)} className={inputClasses} />;
            break;
        case 'email':
            editInput = <input type="email" name={field} value={editValue as string} onChange={(e) => setEditValue(e.target.value)} className={inputClasses} />;
            break;
        case 'phone':
             editInput = <input type="text" name={field} value={editValue as string} onChange={(e) => setEditValue(e.target.value)} className={inputClasses} />;
            break;
        case 'commissionType':
            editInput = (
                <select name={field} value={editValue} onChange={(e) => setEditValue(e.target.value)} className={inputClasses}>
                    {Object.values(CommissionType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
            );
            break;
        case 'commissionValue':
            editInput = <input type="number" name={field} value={editValue} onChange={(e) => setEditValue(e.target.value)} className={inputClasses} />;
            break;
        case 'periodIsUnlimited':
             editInput = (
                <div className="flex items-center h-full">
                    <input type="checkbox" name={field} checked={editValue} onChange={(e) => setEditValue(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-aliant-coral focus:ring-aliant-coral" />
                    <label className="ml-2 text-sm dark:text-white">{editValue ? "Ilimitado" : "Período Fijo"}</label>
                </div>
            );
            break;
        case 'commissionStartDate':
        case 'commissionEndDate':
            editInput = <input type="date" name={field} value={typeof editValue === 'string' ? editValue.split('T')[0] : ''} onChange={(e) => setEditValue(e.target.value)} className={inputClasses} disabled={field === 'commissionEndDate' && referral.periodIsUnlimited} />;
            break;
        case 'linkedClientIds':
            editInput = (
                <ClientMultiSelector
                    allClients={allClients}
                    selectedClientIds={editValue}
                    onChange={(selectedIds) => setEditValue(selectedIds)}
                />
            )
            break;
        default:
            editInput = null;
    }


    return (
        <div className="py-2">
            <dt className="text-sm font-medium text-aliant-grey dark:text-gray-400">{label}</dt>
            <dd className="mt-1 text-sm dark:text-white">
                {isEditing ? (
                    <div className="flex items-start gap-2">
                      <div className="flex-grow">{editInput}</div>
                      {editControls}
                    </div>
                ) : (
                    <div className="group flex justify-between items-center">
                        <span className="truncate pr-4">{displayValue}</span>
                        { isAdmin && field !== 'creationDate' &&
                        <button onClick={() => handleEditClick(field, currentValue)} className="text-gray-400 hover:text-aliant-coral opacity-0 group-hover:opacity-100 transition-all p-1 rounded-full hover:bg-gray-100 dark:hover:bg-aliant-blue-dark">
                            <PencilIcon className="h-4 w-4" />
                        </button>
                        }
                    </div>
                )}
            </dd>
        </div>
    );
  };


  return (
    <div className="grid grid-cols-1 gap-6">
        <div className="bg-aliant-grey-light dark:bg-aliant-blue p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
            <h3 className="text-xl font-semibold mb-2 dark:text-white">Configuración del Referido</h3>
            <dl className="divide-y divide-gray-200 dark:divide-gray-700">
                {renderField('name', 'Nombre')}
                {renderField('email', 'Email')}
                {renderField('phone', 'Teléfono')}
                {renderField('commissionType', 'Tipo de Comisión')}
                {renderField('commissionValue', 'Valor de Comisión')}
                {renderField('periodIsUnlimited', 'Período Ilimitado')}
                {renderField('commissionStartDate', 'Inicio de Comisión')}
                {renderField('commissionEndDate', 'Fin de Comisión')}
                {renderField('linkedClientIds', 'Clientes Vinculados')}
                {renderField('creationDate', 'Fecha de Registro')}
            </dl>
        </div>
    </div>
  );
};

export default ReferralSummaryTab;
