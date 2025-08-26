import React, { useEffect, useState } from 'react';
import { CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, XMarkIcon } from './icons/Icons';
import { ToastType } from '../context/ToastContext';

interface ToastProps {
  id: string;
  message: string;
  type: ToastType;
  onDismiss: (id: string) => void;
  duration?: number;
}

const toastConfig = {
  success: {
    icon: <CheckCircleIcon className="h-6 w-6 text-aliant-turquoise" aria-hidden="true" />,
    style: 'bg-green-50 dark:bg-green-800/30 border-aliant-turquoise dark:border-aliant-turquoise',
    textStyle: 'text-green-800 dark:text-green-200',
    closeStyle: 'text-aliant-turquoise hover:text-green-600 dark:text-green-300 dark:hover:text-green-200'
  },
  error: {
    icon: <XCircleIcon className="h-6 w-6 text-aliant-coral" aria-hidden="true" />,
    style: 'bg-red-50 dark:bg-red-800/30 border-aliant-coral dark:border-aliant-coral',
    textStyle: 'text-red-800 dark:text-red-200',
    closeStyle: 'text-aliant-coral hover:text-red-600 dark:text-red-300 dark:hover:text-red-200'
  },
  warning: {
    icon: <ExclamationTriangleIcon className="h-6 w-6 text-orange-500" aria-hidden="true" />,
    style: 'bg-yellow-50 dark:bg-yellow-800/30 border-orange-500 dark:border-orange-500',
    textStyle: 'text-yellow-800 dark:text-yellow-200',
    closeStyle: 'text-orange-500 hover:text-orange-600 dark:text-orange-300 dark:hover:text-orange-200'
  },
  info: {
    icon: <InformationCircleIcon className="h-6 w-6 text-blue-500" aria-hidden="true" />,
    style: 'bg-blue-50 dark:bg-blue-800/30 border-blue-500 dark:border-blue-500',
    textStyle: 'text-blue-800 dark:text-blue-200',
    closeStyle: 'text-blue-500 hover:text-blue-600 dark:text-blue-300 dark:hover:text-blue-200'
  }
};

const Toast: React.FC<ToastProps> = ({ id, message, type, onDismiss, duration = 5000 }) => {
  const [show, setShow] = useState(true);
  const config = toastConfig[type];

  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        setShow(false);
        // Wait for animation to finish before removing from DOM
        setTimeout(() => onDismiss(id), 300);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onDismiss]);

  const handleDismiss = () => {
    setShow(false);
    setTimeout(() => onDismiss(id), 300);
  };

  return (
    <div
      className={`max-w-sm w-full bg-aliant-grey-light dark:bg-aliant-blue shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden border-l-4 transition-transform transform ${show ? 'animate-fadeInRight' : 'animate-fadeOutRight'} ${config.style}`}
    >
      <div className="p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            {config.icon}
          </div>
          <div className="ml-3 w-0 flex-1 pt-0.5">
            <p className={`text-sm font-medium ${config.textStyle}`}>
              {message}
            </p>
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <button
              onClick={handleDismiss}
              className={`inline-flex rounded-md p-1 focus:outline-none focus:ring-2 focus:ring-offset-2 ${config.closeStyle}`}
            >
              <span className="sr-only">Cerrar</span>
              <XMarkIcon className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Toast;
