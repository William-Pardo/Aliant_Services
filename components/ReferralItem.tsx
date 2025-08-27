
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Referral } from '../types';
import { CommissionType } from '../types';
import useOnClickOutside from '../hooks/useOnClickOutside';
import Modal from './Modal';
import ReferralForm from './ReferralForm';
import { useReferrals } from '../context/ReferralContext';
import { EllipsisVerticalIcon, PencilIcon, TrashIcon } from './icons/Icons';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const ReferralItem: React.FC<{ referral: Referral }> = ({ referral }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const { deleteReferral } = useReferrals();
    const { addToast } = useToast();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    useOnClickOutside(menuRef, () => setIsMenuOpen(false));

    const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement>) => {
        if (!(e.target instanceof Element && e.target.closest('.action-menu-button'))) {
            navigate(`/referrals/${referral.id}`);
        }
    };
    
    const handleDelete = async () => {
        try {
            await deleteReferral(referral.id);
            addToast(`Referido '${referral.name}' eliminado.`, 'success');
        } catch (err: any) {
            addToast(err.message || 'Error al eliminar el referido.', 'error');
        }
        setIsDeleteModalOpen(false);
    };

    const commissionText = referral.commissionType === CommissionType.Percentage
        ? `${referral.commissionValue}%`
        : `$${referral.commissionValue.toLocaleString('en-US')}`;

    return (
        <>
            <tr onClick={handleRowClick} className="hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors duration-200">
                <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-gray-200 dark:bg-aliant-blue-dark rounded-full flex items-center justify-center text-aliant-blue dark:text-gray-300 font-bold">
                            {referral.name.charAt(0)}
                        </div>
                        <div className="ml-4">
                            <div className="text-sm font-medium dark:text-white">{referral.name}</div>
                            <div className="text-sm text-aliant-grey dark:text-gray-400">{referral.email}</div>
                        </div>
                    </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm dark:text-white">{commissionText}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-aliant-grey dark:text-gray-400">{referral.linkedClientIds.length} Cliente(s)</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {isAdmin && (
                        <div className="relative inline-block text-left" ref={menuRef}>
                            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="action-menu-button p-2 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark focus:outline-none">
                                <EllipsisVerticalIcon className="h-5 w-5" />
                            </button>
                            {isMenuOpen && (
                                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-aliant-grey-light dark:bg-aliant-blue ring-1 ring-black ring-opacity-5 z-10 animate-scaleInTopRight">
                                    <div className="py-1">
                                        <a href="#" onClick={(e) => { e.preventDefault(); setIsEditModalOpen(true); setIsMenuOpen(false); }} className="flex items-center w-full px-4 py-2 text-sm text-aliant-blue dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-aliant-blue-dark">
                                            <PencilIcon className="mr-3 h-5 w-5" />
                                            <span>Editar</span>
                                        </a>
                                        <a href="#" onClick={(e) => { e.preventDefault(); setIsDeleteModalOpen(true); setIsMenuOpen(false); }} className="flex items-center w-full px-4 py-2 text-sm text-aliant-coral hover:bg-aliant-coral/10">
                                            <TrashIcon className="mr-3 h-5 w-5" />
                                            <span>Eliminar</span>
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </td>
            </tr>
            <Modal title="Editar Referido" isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} size="4xl">
                <ReferralForm referralToEdit={referral} onFinished={() => setIsEditModalOpen(false)} />
            </Modal>
            <Modal title="Confirmar Eliminación" isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)}>
                <div className="text-center">
                    <p className="dark:text-gray-300 text-lg">¿Estás seguro de que quieres eliminar a <span className="font-bold">{referral.name}</span>?</p>
                    <p className="dark:text-gray-400 text-sm mt-2">Esta acción no se puede deshacer.</p>
                    <div className="flex justify-center space-x-4 pt-4 mt-4">
                        <button onClick={() => setIsDeleteModalOpen(false)} className="bg-gray-200 dark:bg-gray-600 text-aliant-blue dark:text-gray-200 px-6 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancelar</button>
                        <button onClick={handleDelete} className="bg-aliant-coral text-white px-6 py-2 rounded-md hover:opacity-90 transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98]">Eliminar</button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default ReferralItem;
