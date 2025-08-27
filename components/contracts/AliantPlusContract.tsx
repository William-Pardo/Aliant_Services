

import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { updateContract } from '../../services/contractService';
import type { Client, Contract } from '../../types';
import { ContractStatus } from '../../types';
import Spinner from '../Spinner';
import { CurrencyDollarIcon, CloudIcon, UserGroupIcon, BoxIcon, CheckCircleIcon, ClockIcon, CheckIcon } from '../icons/Icons';
import SignatureCanvas from '../SignatureCanvas';


interface AliantPlusContractProps {
    client: Client;
    contract: Contract;
    onFinish: () => void;
}

const AliantPlusContract: React.FC<AliantPlusContractProps> = ({ client, contract, onFinish }) => {
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const { addToast } = useToast();

  const handleSignatureChange = (dataUrl: string | null) => {
    setSignatureDataUrl(dataUrl);
    if (dataUrl) {
      setMessage('');
    }
  };
  
  const handleSignAndSubmit = async () => {
    if (signatureDataUrl) {
      setIsSaving(true);
      try {
        await updateContract({
          ...contract,
          status: ContractStatus.Signed,
          signedDate: new Date().toISOString(),
          signedByName: client.contactPerson, // Using contact person name as signer
          signatureDataUrl: signatureDataUrl,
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
      <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center text-white rounded-full mr-4 mb-4 sm:mb-0 bg-aliant-coral">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h3 className="text-xl font-bold mb-2 text-aliant-coral">{title}</h3>
        <p className="leading-relaxed text-sm text-aliant-grey dark:text-gray-300">{children}</p>
      </div>
    </div>
  );

  return (
    <div className="font-sans antialiased text-aliant-grey dark:text-gray-300">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&display=swap');
        body { font-family: 'Inter', sans-serif; }
      `}</style>
      <div className="max-w-4xl mx-auto">
        
        <header className="text-center mb-8 sm:mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2 text-aliant-coral">
            Contrato Aliant Plus
          </h1>
          <p className="text-sm sm:text-lg text-gray-500 dark:text-gray-400">
            Número de Contrato: <span className="font-semibold text-aliant-turquoise">{contract.id}</span>
          </p>
           <p className="text-sm text-gray-500 dark:text-gray-400">
            Fecha de Diligenciamiento: <span className="font-semibold text-aliant-turquoise">{new Date(contract.creationDate).toLocaleDateString()}</span>
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-10">
          <div className="p-5 rounded-2xl border shadow-md bg-blue-50 border-blue-200 dark:bg-aliant-blue-dark dark:border-blue-800">
            <h2 className="text-xl font-bold mb-2 text-aliant-coral">Proveedor del Servicio</h2>
            <p className="font-medium text-aliant-grey dark:text-gray-200">Aliant</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Representante: William Pardo</p>
          </div>
          <div className="p-5 rounded-2xl border shadow-md bg-blue-50 border-blue-200 dark:bg-aliant-blue-dark dark:border-blue-800">
            <h2 className="text-xl font-bold mb-2 text-aliant-coral">Cliente</h2>
            <p className="font-medium text-aliant-grey dark:text-gray-200">{client.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">ID Cliente: {client.id}</p>
          </div>
        </div>

        <div className="space-y-6 mb-8 sm:mb-10">
            <Section icon={BoxIcon} title="Descripción del Servicio">
                El Proveedor concede al Cliente el derecho no exclusivo e intransferible de acceder y utilizar la aplicación de software como servicio (SaaS) que incluye el plan más completo, con las siguientes características:
                <ul className="list-disc list-inside mt-2 text-sm text-gray-500 dark:text-gray-400">
                  <li>Gestión financiera avanzada (costos fijos y variables, indicadores clave en tiempo real).</li>
                  <li>Control total del negocio (reportes automáticos, tableros visuales y alertas inteligentes).</li>
                  <li>Integraciones externas (importación de reportes de bancos, conexión con tiendas en línea).</li>
                  <li>Automatización inteligente (recomendaciones y predicciones de ventas/compras).</li>
                </ul>
            </Section>
            <Section icon={CloudIcon} title="Espacio de Almacenamiento">
                Se asignan <span className="font-bold text-aliant-turquoise">50 GB de espacio en disco duro</span> para el almacenamiento de datos relacionados con el uso de la aplicación.
            </Section>
            <Section icon={UserGroupIcon} title="Acceso de Usuarios">
                El Cliente tiene derecho a pre-registrar hasta <span className="font-bold text-aliant-turquoise">100+ (Negociación)</span> usuarios que tendrán acceso a la aplicación.
            </Section>
            <Section icon={ClockIcon} title="Vigencia y Renovación">
                El presente contrato tendrá una duración de <span className="font-bold">seis (6) meses</span>, contados a partir de la fecha de inicio del servicio (<span className="font-bold text-aliant-turquoise">{new Date(contract.creationDate).toLocaleDateString()}</span>). Se renovará automáticamente por períodos iguales.
            </Section>
            <Section icon={CurrencyDollarIcon} title="Tarifas y Pagos">
                El Cliente pagará una tarifa mensual de <span className="font-bold text-aliant-turquoise">USD $200</span>. La renovación automática implica el cobro del período de seis (6) meses por adelantado.
            </Section>
            <Section icon={CheckCircleIcon} title="Seguridad y Soporte">
                Este servicio incluye seguridad de nivel superior y soporte premium:
                <ul className="list-disc list-inside mt-2 text-sm text-gray-500 dark:text-gray-400">
                  <li>Seguridad y escalabilidad (multiusuario con permisos, respaldo automático de datos, alto rendimiento).</li>
                  <li>Soporte premium (acompañamiento personalizado y atención prioritaria).</li>
                </ul>
            </Section>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-center mt-8 sm:mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <div>
            <div className="flex flex-col items-center justify-end h-32 mb-4">
                <h2 className="text-2xl font-bold tracking-widest text-aliant-coral" style={{ fontFamily: 'Josefin Sans, sans-serif' }}>Aliant</h2>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Representante</span>
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-4">Firma del Proveedor</p>
          </div>
          <div>
            <h2 className="text-lg font-bold mb-2 text-left sm:text-center text-aliant-coral">Firma del Cliente</h2>
            <SignatureCanvas onSignatureChange={handleSignatureChange} isEditable={true} />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-4">Firma Digital</p>
          </div>
        </div>

        <div className="mt-8 text-center">
            <button
                onClick={handleSignAndSubmit}
                disabled={!signatureDataUrl || isSaving}
                className={`w-full sm:w-auto px-8 py-3 rounded-full text-white font-bold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2 ${
                    signatureDataUrl ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'
                }`}
            >
                {isSaving ? <Spinner size="sm" /> : <CheckIcon className="h-5 w-5" />} Firmar y Enviar
            </button>
            {message && (
                <p className={`mt-4 font-semibold ${signatureDataUrl ? 'text-green-600' : 'text-red-500'}`}>{message}</p>
            )}
        </div>
        
      </div>
    </div>
  );
};

export default AliantPlusContract;
