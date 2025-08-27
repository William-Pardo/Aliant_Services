import React, { useState } from 'react';
import { addTimeLog } from '../services/timeLogService';
import { useToast } from '../context/ToastContext';

interface TimeLogFormProps {
  clientId: string;
  onFinished: () => void;
}

const TimeLogForm: React.FC<TimeLogFormProps> = ({ clientId, onFinished }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    phase: '',
    hours: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.phase || !formData.hours) {
        const validationMessage = 'Todos los campos son obligatorios.';
        setError(validationMessage);
        addToast(validationMessage, 'warning');
        return;
    }

    setLoading(true);
    setError('');

    try {
      await addTimeLog({
        clientId,
        date: formData.date,
        phase: formData.phase,
        hours: parseFloat(formData.hours) || 0,
      });
      addToast('Registro de tiempo guardado.', 'success');
      onFinished();
    } catch (err: any) {
      const errorMessage = err.message || 'Ocurrió un error al guardar el registro.';
      setError(errorMessage);
      addToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };
  
  const baseInputClasses = "mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-aliant-coral sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white placeholder-aliant-grey dark:placeholder-gray-400 transition-colors duration-200";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
       {error && <p className="text-aliant-coral text-sm text-center bg-aliant-coral/10 dark:bg-aliant-coral/20 p-2 rounded-md">{error}</p>}
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label htmlFor="phase" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Fase del Proyecto</label>
          <input type="text" name="phase" id="phase" value={formData.phase} onChange={handleChange} required placeholder="Ej: Desarrollo Backend" className={baseInputClasses} />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="hours" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Horas</label>
                <input type="number" name="hours" id="hours" value={formData.hours} onChange={handleChange} required min="0.5" step="0.5" placeholder="Ej: 8" className={baseInputClasses} />
            </div>
             <div>
                <label htmlFor="date" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Fecha</label>
                <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} required className={baseInputClasses} />
            </div>
        </div>
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onFinished} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
        <button type="submit" disabled={loading} className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
          {loading ? 'Guardando...' : 'Guardar Registro'}
        </button>
      </div>
    </form>
  );
};

export default TimeLogForm;
