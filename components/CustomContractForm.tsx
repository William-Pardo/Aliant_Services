
import React, { useState } from 'react';
import type { Client } from '../types';
import { useToast } from '../context/ToastContext';
import { addContract } from '../services/contractService';
import { fillPlaceholders } from '../services/geminiService';
import Spinner from './Spinner';

interface CustomContractFormProps {
  client: Client;
  onFinished: () => void;
}

const CustomContractForm: React.FC<CustomContractFormProps> = ({ client, onFinished }) => {
  const [serviceType, setServiceType] = useState('');
  const [price, setPrice] = useState('');
  const [content, setContent] = useState('');
  
  const [isCreating, setIsCreating] = useState(false);
  
  const { addToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceType.trim() || !price.trim() || !content.trim()) {
        addToast("Todos los campos son obligatorios.", "warning");
        return;
    }
    setIsCreating(true);
    try {
        const finalContent = fillPlaceholders(content, client, Number(price));
        await addContract({
            clientId: client.id,
            serviceType,
            price: Number(price),
            content: finalContent
        });
        addToast(`Borrador del contrato "${serviceType}" creado.`, "success");
        onFinished();
    } catch (err: any) {
        addToast(err.message || 'Error al crear el contrato.', 'error');
    } finally {
        setIsCreating(false);
    }
  };
  
  const baseInputClasses = "block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-2 focus:ring-aliant-coral/50 sm:text-sm bg-aliant-grey-light dark:bg-aliant-blue-dark text-aliant-blue dark:text-white placeholder-aliant-grey dark:placeholder-gray-400 transition-colors duration-200";

  const placeholderText = `Pega aquí el texto de tu contrato. Asegúrate de que incluya los siguientes placeholders, que serán reemplazados automáticamente:
- [CLIENT_NAME]
- [DATE]
- [PRICE]`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="serviceType" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Nombre del Servicio</label>
                <input type="text" name="serviceType" value={serviceType} onChange={e => setServiceType(e.target.value)} required className={`mt-1 ${baseInputClasses}`} />
            </div>
            <div>
                <label htmlFor="price" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Precio (USD)</label>
                <input type="number" name="price" value={price} onChange={e => setPrice(e.target.value)} required min="0" className={`mt-1 ${baseInputClasses}`} />
            </div>
        </div>
        <div>
            <label htmlFor="content" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Contenido del Contrato</label>
            <textarea
                name="content"
                rows={10}
                value={content}
                onChange={e => {
                    setContent(e.target.value);
                }}
                required
                placeholder={placeholderText}
                className={`mt-1 ${baseInputClasses} font-mono text-xs`}
            />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onFinished} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
            <button 
                type="submit" 
                disabled={isCreating || !serviceType.trim() || !price.trim() || !content.trim()} 
                className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
                {isCreating ? 'Creando...' : 'Crear Contrato'}
            </button>
        </div>
    </form>
  );
};

export default CustomContractForm;
