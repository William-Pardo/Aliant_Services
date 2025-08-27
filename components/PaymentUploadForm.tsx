import React, { useState } from 'react';
import { uploadProof } from '../services/paymentService';
import { Client } from '../types';
import { ArrowUpTrayIcon } from './icons/Icons';
import { useToast } from '../context/ToastContext';

interface PaymentUploadFormProps {
  client: Client;
  onFinished: () => void;
}

const PaymentUploadForm: React.FC<PaymentUploadFormProps> = ({ client, onFinished }) => {
  const [amount, setAmount] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !file) {
      const validationMessage = 'El monto y el archivo son obligatorios.';
      setError(validationMessage);
      addToast(validationMessage, 'warning');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await uploadProof(client.id, parseFloat(amount), file);
      addToast('Comprobante subido para revisión.', 'success');
      onFinished();
    } catch (err: any) {
      const errorMessage = err.message || 'Ocurrió un error al subir el comprobante.';
      setError(errorMessage);
      addToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-aliant-coral text-sm p-2 bg-aliant-coral/10 dark:bg-aliant-coral/20 rounded-md">{error}</p>}
      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Monto del Pago</label>
        <div className="mt-1 relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-aliant-grey sm:text-sm">$</span>
            </div>
            <input 
                type="number" 
                name="amount" 
                id="amount" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                required 
                min="0.01" 
                step="0.01" 
                className="block w-full pl-7 pr-12 sm:text-sm rounded-md border-gray-300 dark:border-gray-600 bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white focus:ring-aliant-coral focus:border-aliant-coral placeholder-aliant-grey dark:placeholder-gray-400 transition-colors duration-200" 
                placeholder="0.00" 
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-aliant-grey sm:text-sm">USD</span>
            </div>
        </div>
      </div>
      <div>
        <label htmlFor="file-upload" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Archivo del Comprobante</label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
                 <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-aliant-grey dark:text-gray-400">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-aliant-grey-light dark:bg-aliant-blue rounded-md font-medium text-aliant-coral hover:opacity-90 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-aliant-coral">
                        <span>Sube un archivo</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} required />
                    </label>
                    <p className="pl-1">o arrástralo aquí</p>
                </div>
                <p className="text-xs text-aliant-grey dark:text-gray-500">PNG, JPG, PDF hasta 10MB</p>
            </div>
        </div>
        {file && <p className="text-sm text-aliant-grey mt-2">Archivo seleccionado: {file.name}</p>}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onFinished} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
        <button type="submit" disabled={loading || !file || !amount} className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
          {loading ? 'Subiendo...' : 'Subir Comprobante'}
        </button>
      </div>
    </form>
  );
};

export default PaymentUploadForm;
