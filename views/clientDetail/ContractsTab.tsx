

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { Client, Contract } from '../../types';
import { ContractStatus, ClientStatus } from '../../types';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { getContractsByClientId, addContract, updateContract, deleteContract } from '../../services/contractService';
import { generateContractContentRemote, contractTemplates } from '../../services/geminiService';
import { PlusIcon, SparklesIcon, DocumentTextIcon, ClipboardDocumentCheckIcon, SignatureIcon, TrashIcon, InformationCircleIcon, GlobeAltIcon, ShareIcon, MagnifyingGlassIcon, DocumentPlusIcon, BoxIcon, PaperAirplaneIcon, WhatsappIcon, CheckIcon } from '../../components/icons/Icons';
import { useAuth } from '../../context/AuthContext';
import useOnClickOutside from '../../hooks/useOnClickOutside';
import AliantGoContract from '../../components/contracts/AliantGoContract';
import AliantProContract from '../../components/contracts/AliantProContract';
import AliantPlusContract from '../../components/contracts/AliantPlusContract';
import ServiceContractCustom, { ServiceContractCustomRef } from '../../components/contracts/ServiceContractCustom';
import SignatureCanvas from '../../components/SignatureCanvas';

// --- Sub-component: ContractSigningModal ---
const ContractSigningModal: React.FC<{ contract: Contract | null, onClose: () => void, onSigned: () => void }> = ({ contract, onClose, onSigned }) => {
    const [signedByName, setSignedByName] = useState('');
    const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>('');
    const [isSaving, setIsSaving] = useState(false);
    const { addToast } = useToast();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    
    if (!contract) return null;

    const handleSign = async () => {
        if (!signedByName || !signatureDataUrl) {
            addToast('Debe escribir su nombre y firmar.', 'warning');
            return;
        }
        setIsSaving(true);
        try {
            await updateContract({
                ...contract,
                status: ContractStatus.Signed,
                signedDate: new Date().toISOString(),
                signedByName,
                signatureDataUrl
            });
            addToast('Contrato firmado correctamente.', 'success');
            onSigned();
            onClose();
        } catch(err: any) {
            addToast(err.message || 'Error al firmar el contrato.', 'error');
        } finally {
            setIsSaving(false);
        }
    };
    
    return (
        <Modal title={contract.serviceType} isOpen={!!contract} onClose={onClose} size="4xl">
            <div className="space-y-6">
                <div className="max-h-96 overflow-y-auto p-4 bg-gray-50 dark:bg-aliant-blue-dark rounded-md border border-gray-200 dark:border-gray-700">
                    <pre className="text-sm whitespace-pre-wrap font-sans dark:text-gray-300">{contract.content}</pre>
                </div>

                {contract.status === ContractStatus.Signed ? (
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                        <h4 className="font-semibold text-lg dark:text-white">Detalles de la Firma</h4>
                        <p className="dark:text-gray-300">Firmado por: {contract.signedByName}</p>
                        <p className="dark:text-gray-300">Fecha: {new Date(contract.signedDate || '').toLocaleString()}</p>
                        <img src={contract.signatureDataUrl} alt="Firma" className="mt-2 bg-white rounded-md max-w-xs" />
                    </div>
                ) : isAdmin ? (
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
                        <h4 className="font-semibold text-lg dark:text-white">Firmar Contrato</h4>
                         <div>
                            <label htmlFor="signedByName" className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Nombre Completo</label>
                            <input type="text" id="signedByName" value={signedByName} onChange={(e) => setSignedByName(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-aliant-coral focus:ring-aliant-coral sm:text-sm bg-white dark:bg-aliant-blue text-aliant-blue dark:text-white placeholder-gray-600 dark:placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-aliant-blue dark:text-gray-300">Firma</label>
                            <SignatureCanvas onSignatureChange={setSignatureDataUrl} isEditable={true}/>
                        </div>
                        <div className="text-right">
                             <button onClick={handleSign} disabled={isSaving || !signedByName || !signatureDataUrl} className="flex items-center justify-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-aliant-coral hover:opacity-90 disabled:opacity-50 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] disabled:scale-100">
                                {isSaving ? <Spinner size="sm" /> : <SignatureIcon className="h-5 w-5" />}
                                Firmar y Aceptar
                             </button>
                        </div>
                    </div>
                ) : (
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-center">
                        <InformationCircleIcon className="h-8 w-8 mx-auto text-orange-500" />
                        <h4 className="font-semibold text-lg dark:text-white mt-2">Pendiente de Firma</h4>
                        <p className="dark:text-gray-400 mt-1">Este contrato está esperando ser firmado. Solo los administradores pueden completar esta acción.</p>
                    </div>
                )}
            </div>
        </Modal>
    );
};


const ShareLinkModal: React.FC<{ contract: Contract, onClose: () => void }> = ({ contract, onClose }) => {
    const { addToast } = useToast();
    const publicUrl = `${window.location.origin}${window.location.pathname}#/sign/${contract.shareableId}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(publicUrl);
        addToast("Enlace copiado al portapapeles.", 'success');
    };

    return (
        <Modal title="Enviar Contrato al Cliente" isOpen={!!contract} onClose={onClose}>
            <div className="space-y-4">
                <p className="dark:text-gray-300">Copia este enlace y envíalo a tu cliente para que pueda revisar y firmar el contrato.</p>
                <div className="flex items-center space-x-2 p-2 bg-gray-100 dark:bg-aliant-blue-dark rounded-md">
                    <input type="text" readOnly value={publicUrl} className="w-full bg-transparent border-none text-sm text-gray-600 dark:text-gray-400 focus:ring-0" />
                    <button onClick={handleCopy} className="bg-aliant-coral text-white px-3 py-1 rounded-md text-sm hover:opacity-90">Copiar</button>
                </div>
                 <div className="text-right pt-2">
                     <button onClick={onClose} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cerrar</button>
                </div>
            </div>
        </Modal>
    );
};

// --- Sub-component: SendOptionsModal ---
const SendOptionsModal: React.FC<{ contract: Contract, onClose: () => void, onConfirm: (options: { sendEmail: boolean, sendWhatsApp: boolean }) => void, isSending: boolean }> = ({ contract, onClose, onConfirm, isSending }) => {
    const [sendEmail, setSendEmail] = useState(true);
    const [sendWhatsApp, setSendWhatsApp] = useState(false);
    const { addToast } = useToast();

    const handleConfirm = () => {
        if (!sendEmail && !sendWhatsApp) {
            addToast("Debes seleccionar al menos un método de envío.", 'warning');
            return;
        }
        onConfirm({ sendEmail, sendWhatsApp });
    }

    const ToggleSwitch: React.FC<{ checked: boolean, onChange: (checked: boolean) => void, label: string, icon: React.ReactNode }> = ({ checked, onChange, label, icon }) => (
        <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-aliant-blue-dark rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer">
            <div className="flex items-center">
                {icon}
                <span className="ml-3 font-medium text-aliant-blue dark:text-gray-200">{label}</span>
            </div>
            <div className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${checked ? 'bg-aliant-turquoise' : 'bg-gray-200 dark:bg-gray-600'}`}>
                <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
            </div>
            <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        </label>
    );

    return (
        <Modal title={`Enviar "${contract.serviceType}"`} isOpen={!!contract} onClose={onClose}>
            <div className="space-y-4">
                <p className="text-sm text-aliant-grey dark:text-gray-400">Selecciona cómo notificar al cliente sobre el nuevo contrato listo para firmar. Se enviará un enlace único.</p>
                <div className="space-y-3">
                    <ToggleSwitch 
                        label="Notificar por Correo Electrónico" 
                        icon={<PaperAirplaneIcon className="h-5 w-5 text-aliant-blue dark:text-gray-300"/>}
                        checked={sendEmail} 
                        onChange={setSendEmail} 
                    />
                    <ToggleSwitch 
                        label="Notificar por WhatsApp" 
                        icon={<WhatsappIcon className="h-5 w-5 text-green-500"/>}
                        checked={sendWhatsApp} 
                        onChange={setSendWhatsApp} 
                    />
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                     <button type="button" onClick={onClose} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
                    <button onClick={handleConfirm} disabled={isSending} className="bg-aliant-coral text-white px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50 flex items-center justify-center min-w-[150px]">
                        {isSending ? <Spinner size="sm" /> : 'Confirmar Envío'}
                    </button>
                </div>
            </div>
        </Modal>
    );
};


// --- Main Component: ContractsTab ---
const ContractsTab: React.FC<{ client: Client }> = ({ client }) => {
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const { addToast } = useToast();
  const [contractToShare, setContractToShare] = useState<Contract | null>(null);
  const [isSending, setIsSending] = useState<string | null>(null);
  const [contractToSendOptions, setContractToSendOptions] = useState<Contract | null>(null);
  const [contractToDelete, setContractToDelete] = useState<Contract | null>(null);
  
  const addMenuRef = useRef<HTMLDivElement>(null);
  const customContractRef = useRef<ServiceContractCustomRef>(null);
  useOnClickOutside(addMenuRef, () => setIsAddMenuOpen(false));
  
  const contractTypeIcons: { [key:string]: React.ReactElement } = {
    'Aliant Go': <SparklesIcon className="h-8 w-8 text-gray-400 dark:text-gray-300 mr-4"/>,
    'Aliant Pro': <BoxIcon className="h-8 w-8 text-gray-400 dark:text-gray-300 mr-4"/>,
    'Aliant Plus': <BoxIcon className="h-8 w-8 text-gray-400 dark:text-gray-300 mr-4"/>,
    'default': <DocumentTextIcon className="h-8 w-8 text-gray-400 dark:text-gray-300 mr-4"/>
  };
  
  const contractStatusColors: { [key in ContractStatus]: { badge: string, text: string } } = {
    [ContractStatus.Draft]: { badge: 'bg-yellow-100 dark:bg-yellow-500/20', text: 'text-yellow-800 dark:text-yellow-200' },
    [ContractStatus.Sent]: { badge: 'bg-blue-100 dark:bg-blue-500/20', text: 'text-blue-800 dark:text-blue-200' },
    [ContractStatus.Signed]: { badge: 'bg-green-100 dark:bg-aliant-turquoise/20', text: 'text-green-800 dark:text-aliant-turquoise' },
    [ContractStatus.Voided]: { badge: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-300' },
  };

  const fetchContracts = useCallback(async () => {
    setLoading(true);
    try {
        const data = await getContractsByClientId(client.id);
        setContracts(data);
    } catch(error) {
        console.error("Failed to fetch contracts", error);
    } finally {
        setLoading(false);
    }
  }, [client.id]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const handleAddContractClick = async (type: string) => {
    setIsAddMenuOpen(false);
    setLoading(true);
    try {
        const price = type === 'Aliant Go' ? 50 : type === 'Aliant Pro' ? 100 : 200;
        const content = await generateContractContentRemote(client, type, price);
        await addContract({
            clientId: client.id,
            serviceType: type,
            price: price,
            content
        });
        addToast(`Borrador del contrato "${type}" creado.`, 'success');
        await fetchContracts();
    } catch (err: any) {
        addToast(err.message || 'Error al crear el contrato.', 'error');
    } finally {
        setLoading(false);
    }
  };

   const handleAddCustomContract = async () => {
    setIsAddMenuOpen(false);
    setLoading(true);
    try {
        const defaultDescription = 'El Proveedor concede al Cliente el derecho no exclusivo e intransferible de acceder y utilizar la aplicación de software como servicio (SaaS). El servicio se basa en un conjunto de módulos y sus funcionalidades, cuyo uso es único y exclusivo para el personal de la empresa del Cliente. Los módulos y sus funciones incluyen: gestión financiera, manejo de costos, indicadores en tiempo real, control de negocio, reportes automáticos, tableros visuales, alertas inteligentes, automatización e integraciones externas con sistemas contables, bancos y tiendas en línea.';
        await addContract({
            clientId: client.id,
            serviceType: 'Personalizado',
            price: 200, // Default price
            content: JSON.stringify({ description: defaultDescription })
        });
        addToast(`Borrador de contrato "Personalizado" creado.`, 'success');
        await fetchContracts();
    } catch (err: any) {
        addToast(err.message || 'Error al crear el contrato personalizado.', 'error');
    } finally {
        setLoading(false);
    }
  };
  
  const handleSendClick = (contract: Contract) => {
    setContractToSendOptions(contract);
  };
  
  const handleConfirmSend = async (contract: Contract, options: { sendEmail: boolean, sendWhatsApp: boolean }) => {
    setIsSending(contract.id);
    try {
      await updateContract({ ...contract, status: ContractStatus.Sent });
      await fetchContracts();
      setContractToSendOptions(null);
      
      let notificationsSent = [];
      if (options.sendEmail) notificationsSent.push("correo electrónico");
      if (options.sendWhatsApp) notificationsSent.push("WhatsApp");
      
      addToast(`Contrato enviado. Notificación por ${notificationsSent.join(' y ')} despachada (simulado).`, "success");

    } catch (err: any) {
      addToast(err.message || 'Error al enviar el contrato.', 'error');
    } finally {
      setIsSending(null);
    }
  };

  const handleDeleteContract = async () => {
    if (!contractToDelete) return;
    try {
      await deleteContract(contractToDelete.id);
      addToast(`Contrato "${contractToDelete.serviceType}" ha sido eliminado.`, 'success');
      setContractToDelete(null);
      fetchContracts();
    } catch (err: any) {
      addToast(err.message || 'Error al eliminar el contrato.', 'error');
      setContractToDelete(null);
    }
  };
  
  const handleSaveCustomContract = () => {
    customContractRef.current?.handleSave();
  };

  const renderContractModal = () => {
    if (!selectedContract) return null;

    const commonFinishCallback = () => {
        fetchContracts();
        setSelectedContract(null);
    };
    
    if (selectedContract.serviceType === 'Personalizado') {
        if (selectedContract.status === ContractStatus.Draft) {
            return (
                <Modal 
                    title="Editar y Firmar Contrato Personalizado" 
                    isOpen={true} 
                    onClose={() => setSelectedContract(null)} 
                    size="6xl"
                    headerActions={
                        <button 
                            onClick={handleSaveCustomContract} 
                            className="p-2 text-gray-500 rounded-full hover:bg-gray-200 dark:hover:bg-aliant-blue-dark dark:text-gray-300 dark:hover:text-white transition-colors"
                            title="Guardar cambios del borrador"
                        >
                            <CheckIcon className="h-6 w-6" />
                        </button>
                    }
                >
                    <ServiceContractCustom 
                        ref={customContractRef} 
                        client={client} 
                        contract={selectedContract} 
                        onFinish={commonFinishCallback} 
                    />
                </Modal>
            );
        } else {
             return <ContractSigningModal contract={selectedContract} onClose={() => setSelectedContract(null)} onSigned={commonFinishCallback} />;
        }
    }
    
    // Handle standard template contracts
    const contractComponents: { [key: string]: React.FC<any> } = {
        'Aliant Go': AliantGoContract,
        'Aliant Pro': AliantProContract,
        'Aliant Plus': AliantPlusContract,
    };
    
    const ContractComponent = contractComponents[selectedContract.serviceType];
    
    if (ContractComponent) {
        return (
             <Modal title={selectedContract.serviceType} isOpen={true} onClose={() => setSelectedContract(null)} size="4xl">
                <ContractComponent
                    client={client}
                    contract={selectedContract}
                    onFinish={commonFinishCallback}
                />
            </Modal>
        );
    }

    // Fallback for other contract types or non-draft custom contracts
    return <ContractSigningModal contract={selectedContract} onClose={() => setSelectedContract(null)} onSigned={commonFinishCallback} />;
  };


  return (
    <>
      <div className="bg-white dark:bg-aliant-blue rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div className="p-4 border-b border-gray-200 dark:border-aliant-blue-dark flex justify-between items-center">
          <h3 className="text-xl font-semibold">Contratos</h3>
          {contracts.length > 0 && (
            <div className="relative" ref={addMenuRef}>
                 <button onClick={() => setIsAddMenuOpen(prev => !prev)} className="flex items-center bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Añadir Contrato
                </button>
                {isAddMenuOpen && (
                    <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-aliant-grey-light dark:bg-aliant-blue ring-1 ring-black ring-opacity-5 focus:outline-none z-10 animate-scaleInTopRight">
                        <div className="py-1" role="menu" aria-orientation="vertical">
                            <p className="px-4 py-2 text-xs text-aliant-grey dark:text-gray-400 uppercase">Seleccionar Plantilla</p>
                            {Object.keys(contractTemplates).map(type => (
                            <button
                                key={type}
                                onClick={() => handleAddContractClick(type)}
                                className="w-full text-left flex items-center px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark"
                                role="menuitem"
                            >
                                {type}
                            </button>
                            ))}
                             <div className="border-t border-gray-200 dark:border-aliant-blue-dark my-1"></div>
                             <button
                                onClick={handleAddCustomContract}
                                className="w-full text-left flex items-center px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark"
                                role="menuitem"
                            >
                                Contrato Personalizado
                            </button>
                        </div>
                    </div>
                )}
            </div>
          )}
        </div>
        
        {loading ? (
            <div className="p-8 flex justify-center"><Spinner /></div>
        ) : contracts.length === 0 ? (
            <EmptyState
                icon={<DocumentPlusIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />}
                title="Sin contratos"
                message="Genera un nuevo contrato para este cliente para formalizar tus servicios y asegurar los acuerdos."
                action={(
                    <div className="relative inline-block" ref={addMenuRef}>
                        <button onClick={() => setIsAddMenuOpen(prev => !prev)} className="flex items-center mx-auto bg-aliant-coral hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]">
                            <PlusIcon className="h-5 w-5 mr-2" />
                            Añadir Contrato
                        </button>
                        {isAddMenuOpen && (
                            <div className="origin-top-center absolute bottom-full mb-2 w-56 rounded-md shadow-lg bg-aliant-grey-light dark:bg-aliant-blue ring-1 ring-black ring-opacity-5 focus:outline-none z-10 animate-scaleIn">
                                <div className="py-1" role="menu" aria-orientation="vertical">
                                    <p className="px-4 py-2 text-xs text-aliant-grey dark:text-gray-400 uppercase">Seleccionar Plantilla</p>
                                    {Object.keys(contractTemplates).map(type => (
                                        <button
                                            key={type}
                                            onClick={() => handleAddContractClick(type)}
                                            className="w-full text-left flex items-center px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark"
                                            role="menuitem"
                                        >
                                            {type}
                                        </button>
                                    ))}
                                    <div className="border-t border-gray-200 dark:border-aliant-blue-dark my-1"></div>
                                    <button
                                        onClick={handleAddCustomContract}
                                        className="w-full text-left flex items-center px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark"
                                        role="menuitem"
                                    >
                                        Contrato Personalizado
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            />
        ) : (
             <ul className="divide-y divide-gray-200 dark:divide-aliant-blue-dark">
                {contracts.map(contract => (
                    <li key={contract.id} className="p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors duration-200 flex justify-between items-center">
                        <div className="flex items-center">
                            {contractTypeIcons[contract.serviceType] || contractTypeIcons.default}
                            <div>
                                <p className="font-semibold dark:text-white">{contract.serviceType}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Creado: {new Date(contract.creationDate).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${contractStatusColors[contract.status].badge} ${contractStatusColors[contract.status].text}`}>
                                {contract.status}
                            </span>
                            
                            {contract.status === ContractStatus.Draft && (
                                <div className="relative group">
                                    <button 
                                        onClick={() => handleSendClick(contract)}
                                        disabled={isSending === contract.id || !isAdmin || client.status !== ClientStatus.Active}
                                        className="bg-aliant-turquoise hover:opacity-90 text-white font-bold py-1 px-3 rounded-lg transition-colors duration-200 text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSending === contract.id ? <Spinner size="sm" /> : <PaperAirplaneIcon className="h-4 w-4" />}
                                        Enviar
                                    </button>
                                    {(!isAdmin || client.status !== ClientStatus.Active) && (
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs px-3 py-1.5 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                            {!isAdmin 
                                                ? "Solo los administradores pueden enviar contratos." 
                                                : "El cliente debe estar 'Activo' para enviarle un contrato."
                                            }
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-900"></div>
                                        </div>
                                    )}
                                </div>
                            )}
                            {isAdmin && contract.status === ContractStatus.Sent && contract.shareableId && (
                                <button 
                                onClick={() => setContractToShare(contract)}
                                className="bg-blue-500 hover:opacity-90 text-white font-bold py-1 px-3 rounded-lg transition-colors duration-200 text-sm"
                                >
                                Copiar Enlace
                                </button>
                            )}
                             <button onClick={() => setSelectedContract(contract)} className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-aliant-blue dark:text-gray-200 font-bold py-1 px-3 rounded-lg transition-colors duration-200 text-sm">
                                {contract.status === ContractStatus.Signed ? 'Ver' : (isAdmin ? 'Ver y Firmar' : 'Ver')}
                            </button>
                             {(contract.status === ContractStatus.Draft || contract.status === ContractStatus.Sent) && (
                                <div className="relative group">
                                    <button
                                    onClick={() => isAdmin && setContractToDelete(contract)}
                                    disabled={!isAdmin}
                                    className="text-aliant-coral hover:bg-aliant-coral/10 p-2 rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                                    title="Eliminar contrato"
                                    >
                                    <TrashIcon className="h-5 w-5" />
                                    </button>
                                    {!isAdmin && (
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs px-3 py-1.5 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                            Solo los administradores pueden eliminar contratos.
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-900"></div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        )}
      </div>
      
      {contractToShare && <ShareLinkModal contract={contractToShare} onClose={() => setContractToShare(null)} />}
      
      {contractToSendOptions && (
          <SendOptionsModal
              contract={contractToSendOptions}
              onClose={() => setContractToSendOptions(null)}
              onConfirm={(options) => handleConfirmSend(contractToSendOptions, options)}
              isSending={isSending === contractToSendOptions.id}
          />
      )}
      
      {contractToDelete && (
        <Modal title="Confirmar Eliminación" isOpen={!!contractToDelete} onClose={() => setContractToDelete(null)}>
          <div className="text-center">
            <p className="dark:text-gray-300 text-lg">¿Estás seguro de que quieres eliminar el contrato <span className="font-bold">"{contractToDelete.serviceType}"</span>?</p>
            <p className="dark:text-gray-400 text-sm mt-2">Esta acción no se puede deshacer.</p>
            <div className="flex justify-center space-x-4 pt-4 mt-4">
              <button onClick={() => setContractToDelete(null)} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-6 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
              <button onClick={handleDeleteContract} className="bg-aliant-coral text-white px-6 py-2 rounded-md hover:opacity-90">Eliminar</button>
            </div>
          </div>
        </Modal>
      )}

      {renderContractModal()}
    </>
  );
};

export default ContractsTab;
