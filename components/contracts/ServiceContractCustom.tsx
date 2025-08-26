

import React, { useState, useEffect, useImperativeHandle } from 'react';
import { useToast } from '../../context/ToastContext';
import { updateContract } from '../../services/contractService';
import type { Client, Contract } from '../../types';
import { ContractStatus } from '../../types';
import Spinner from '../Spinner';
import { CurrencyDollarIcon, BoxIcon, CheckCircleIcon, ClockIcon, CheckIcon, TrashIcon } from '../icons/Icons';
import SignatureCanvas from '../SignatureCanvas';

export interface ServiceContractCustomRef {
  handleSave: () => Promise<void>;
}

interface ServiceContractCustomProps {
    client: Client;
    contract: Contract;
    onFinish: () => void;
}

const ServiceContractCustom = React.forwardRef<ServiceContractCustomRef, ServiceContractCustomProps>(({ client, contract, onFinish }, ref) => {
    const isEditable = contract.status === ContractStatus.Draft;

    let initialDescription = 'El Proveedor concede al Cliente el derecho no exclusivo e intransferible de acceder y utilizar la aplicación de software como servicio (SaaS). El servicio se basa en un conjunto de módulos y sus funcionalidades, cuyo uso es único y exclusivo para el personal de la empresa del Cliente. Los módulos y sus funciones incluyen: gestión financiera, manejo de costos, indicadores en tiempo real, control de negocio, reportes automáticos, tableros visuales, alertas inteligentes, automatización e integraciones externas con sistemas contables, bancos y tiendas en línea.';
    
    if (isEditable) {
        try {
            const parsedContent = JSON.parse(contract.content);
            if (parsedContent.description) {
                initialDescription = parsedContent.description;
            }
        } catch (e) {
            console.error("Could not parse contract content, using default.", e);
        }
    }

    const [isSignedByClient, setIsSignedByClient] = useState(false);
    const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
    const [message, setMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [servicePrice, setServicePrice] = useState(String(contract.price));
    const [serviceDescription, setServiceDescription] = useState(initialDescription);
    const { addToast } = useToast();
    
    // Define custom colors based on the logo
    const aliantPrimary = '#F26F5D';
    const aliantSecondary = '#00A99D';
    const aliantText = '#4A4A4A';

    const handleSignatureChange = (dataUrl: string | null) => {
        setSignatureDataUrl(dataUrl);
        setIsSignedByClient(!!dataUrl);
        if (dataUrl) {
            setMessage('');
        }
    };

    const handleSave = async () => {
      if (!isEditable) return;
      setIsSaving(true);
      try {
          const updatedContent = JSON.stringify({ description: serviceDescription });
          await updateContract({
              ...contract,
              content: updatedContent,
              price: Number(servicePrice),
          });
          addToast('Borrador del contrato guardado.', 'success');
          onFinish();
      } catch (err: any) {
          addToast(err.message || 'Error al guardar el borrador.', 'error');
      } finally {
          setIsSaving(false);
      }
    };
    
    useImperativeHandle(ref, () => ({
      handleSave,
    }));
  
    const handleSignAndSubmit = async () => {
        if (isSignedByClient && signatureDataUrl) {
            setIsSaving(true);
            
            // Create a static, non-editable text version of the contract for storage
            const finalStaticContent = `
CONTRATO DE SERVICIO PERSONALIZADO

PROVEEDOR: Aliant
CLIENTE: ${client.name}
FECHA DE FIRMA: ${new Date().toLocaleDateString('es-ES')}
--------------------------------------------------

DESCRIPCIÓN DEL SERVICIO:
${serviceDescription}

--------------------------------------------------
TARIFAS Y PAGOS:
El Cliente pagará una tarifa mensual de USD $${servicePrice}. La renovación automática implica el cobro del período de seis (6) meses por adelantado.

--------------------------------------------------
DERECHOS DE USO DEL CÓDIGO:
Los derechos de uso sobre el código de la plataforma y sus funcionalidades asociadas son únicos y exclusivos para la compañía Aliant. El Cliente obtiene una licencia de uso no exclusiva e intransferible que se mantiene vigente únicamente por el período en que se encuentre activo y al día con el pago del servicio. El acceso al código fuente o la ingeniería inversa están estrictamente prohibidos.

--------------------------------------------------
VIGENCIA Y RENOVACIÓN:
El presente contrato tendrá una duración de seis (6) meses, contados a partir de la fecha de inicio del servicio (${new Date(contract.creationDate).toLocaleDateString('es-ES')}). Se renovará automáticamente por períodos iguales.
            `;

            try {
                await updateContract({
                    ...contract,
                    status: ContractStatus.Signed,
                    signedDate: new Date().toISOString(),
                    signedByName: client.contactPerson,
                    signatureDataUrl,
                    content: finalStaticContent, // Store static text
                    price: Number(servicePrice),
                });
                addToast('¡Contrato firmado y enviado con éxito!', 'success');
                onFinish();
            } catch (err: any) {
                addToast(err.message || "Error al guardar la firma.", 'error');
            } finally {
                setIsSaving(false);
            }
        } else {
            setMessage('Por favor, firme el contrato para poder enviarlo.');
        }
    };

    const Section: React.FC<{ icon: React.ElementType, title: string, children: React.ReactNode }> = ({ icon: Icon, title, children }) => (
        <div className="flex flex-col sm:flex-row items-start p-6 bg-white dark:bg-aliant-blue-dark rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-xl">
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center text-white rounded-full mr-4 mb-4 sm:mb-0" style={{ backgroundColor: aliantPrimary }}>
                <Icon size={24} className="h-6 w-6"/>
            </div>
            <div>
                <h3 className="text-xl font-bold mb-2" style={{ color: aliantPrimary }}>{title}</h3>
                <div className="leading-relaxed text-sm text-aliant-grey dark:text-gray-300">{children}</div>
            </div>
        </div>
    );

    return (
    <div className="font-sans antialiased" style={{ color: aliantText }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&display=swap');
        body { font-family: 'Inter', sans-serif; }
      `}</style>
      <div className="max-w-4xl mx-auto">
        
        <header className="text-center mb-8 sm:mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2" style={{ color: aliantPrimary }}>
            Crear Contrato Personalizado
          </h1>
           <p className="text-sm text-gray-500 dark:text-gray-400">
            Número de Contrato: <span className="font-semibold" style={{ color: aliantSecondary }}>{contract.id}</span>
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Fecha de Diligenciamiento: <span className="font-semibold" style={{ color: aliantSecondary }}>{new Date(contract.creationDate).toLocaleDateString()}</span>
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-10">
          <div className="p-5 rounded-2xl border shadow-md bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <h2 className="text-xl font-bold mb-2" style={{ color: aliantPrimary }}>Proveedor del Servicio</h2>
            <p className="font-medium text-aliant-grey dark:text-gray-200">Aliant</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Representante: William Pardo</p>
          </div>
          <div className="p-5 rounded-2xl border shadow-md bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <h2 className="text-xl font-bold mb-2" style={{ color: aliantPrimary }}>Cliente</h2>
            <p className="font-medium text-aliant-grey dark:text-gray-200">{client.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">ID Cliente: {client.id}</p>
          </div>
        </div>

        <div className="space-y-6 mb-8 sm:mb-10">
          <Section icon={BoxIcon} title="Descripción del Servicio">
            <textarea
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm resize-y focus:outline-none focus:border-aliant-coral bg-gray-50 dark:bg-aliant-blue-dark"
              value={serviceDescription}
              onChange={(e) => setServiceDescription(e.target.value)}
              rows={8}
              readOnly={!isEditable}
            />
          </Section>
          
          <Section icon={CurrencyDollarIcon} title="Tarifas y Pagos">
            El Cliente pagará una tarifa mensual de USD $
            <input
              type="number"
              className="font-bold text-lg p-1 w-24 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-aliant-coral bg-transparent"
              value={servicePrice}
              onChange={(e) => setServicePrice(e.target.value)}
              readOnly={!isEditable}
            />. La renovación automática implica el cobro del período de seis (6) meses por adelantado.
          </Section>

          <Section icon={CheckCircleIcon} title="Derechos de Uso del Código">
            <p>Los derechos de uso sobre el código de la plataforma y sus funcionalidades asociadas son únicos y exclusivos para la compañía Aliant. El Cliente obtiene una licencia de uso no exclusiva e intransferible que se mantiene vigente únicamente por el período en que se encuentre activo y al día con el pago del servicio. El acceso al código fuente o la ingeniería inversa están estrictamente prohibidos.</p>
          </Section>

          <Section icon={ClockIcon} title="Vigencia y Renovación">
            <p>El presente contrato tendrá una duración de <span className="font-bold">seis (6) meses</span>, contados a partir de la fecha de inicio del servicio (<span className="font-bold" style={{ color: aliantSecondary }}>{new Date(contract.creationDate).toLocaleDateString()}</span>). Se renovará automáticamente por períodos iguales.</p>
          </Section>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-center mt-8 sm:mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <div>
            <div className="flex flex-col items-center justify-end h-32 mb-4">
                <h2 className="text-2xl font-bold tracking-widest" style={{ color: aliantPrimary, fontFamily: 'Josefin Sans, sans-serif' }}>Aliant</h2>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Representante</span>
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-4">Firma del Proveedor</p>
          </div>
          <div>
            <h2 className="text-lg font-bold mb-2 text-left sm:text-center" style={{ color: aliantPrimary }}>Firma del Cliente</h2>
            <SignatureCanvas onSignatureChange={handleSignatureChange} isEditable={isEditable} />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-4">Firma Digital</p>
          </div>
        </div>

        {isEditable && (
            <div className="mt-8 text-center">
                <button
                    onClick={handleSignAndSubmit}
                    disabled={!isSignedByClient || isSaving || !isEditable}
                    className={`w-full sm:w-auto px-8 py-3 rounded-full text-white font-bold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2 ${
                        isSignedByClient ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'
                    }`}
                >
                    {isSaving ? <Spinner size="sm"/> : <CheckIcon className="h-5 w-5" />} Firmar y Enviar
                </button>
                {message && (
                    <p className={`mt-4 font-semibold ${isSignedByClient ? 'text-green-600' : 'text-red-500'}`}>{message}</p>
                )}
            </div>
        )}
      </div>
    </div>
    );
});

export default ServiceContractCustom;
