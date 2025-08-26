
import React, { useRef, useState, useEffect } from 'react';
import { TrashIcon } from './icons/Icons';

interface SignatureCanvasProps {
  onSignatureChange: (dataUrl: string | null) => void;
  isEditable: boolean;
}

const SignatureCanvas: React.FC<SignatureCanvasProps> = ({ onSignatureChange, isEditable }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);

  const getContext = () => canvasRef.current!.getContext('2d')!;

  const startDrawing = ({ nativeEvent }: React.MouseEvent | React.TouchEvent) => {
    if (!isEditable) return;
    const event = (nativeEvent instanceof MouseEvent) ? nativeEvent : nativeEvent.touches[0];
    if (!event) return;
    const { clientX, clientY } = event;
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    getContext().beginPath();
    getContext().moveTo(x, y);
    setIsDrawing(true);
    setIsEmpty(false);
  };

  const draw = ({ nativeEvent }: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !isEditable) return;
    const event = (nativeEvent instanceof MouseEvent) ? nativeEvent : nativeEvent.touches[0];
    if (!event) return;
    const { clientX, clientY } = event;
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    getContext().lineTo(x, y);
    getContext().stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing || !isEditable) return;
    getContext().closePath();
    setIsDrawing(false);
    if (canvasRef.current && !isEmpty) {
        onSignatureChange(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    if (!isEditable) return;
    const canvas = canvasRef.current!;
    const ctx = getContext();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsEmpty(true);
    onSignatureChange(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = getContext();
    const isDarkMode = document.documentElement.classList.contains('dark');

    const resizeCanvas = () => {
        const parentWidth = canvas.parentElement!.offsetWidth;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = parentWidth * dpr;
        canvas.height = 120 * dpr;
        ctx.scale(dpr, dpr);
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.strokeStyle = isDarkMode ? '#e5e7eb' : '#2d3748';
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  return (
    <div className="w-full relative flex flex-col items-center">
      <canvas
        ref={canvasRef}
        className={`w-full h-32 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-aliant-blue-dark ${isEditable ? 'touch-none' : 'touch-none opacity-70 cursor-not-allowed'}`}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseOut={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
      {isEmpty && (
        <p className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-gray-400 text-sm italic pointer-events-none">
          {isEditable ? "Firme aquí con su dedo o mouse" : "Sin firma"}
        </p>
      )}
      {isEditable && (
        <button
            type="button"
            onClick={clearCanvas}
            className="mt-2 px-4 py-2 text-xs font-semibold rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors flex items-center gap-1"
        >
            <TrashIcon className="h-3.5 w-3.5" /> Limpiar
        </button>
      )}
    </div>
  );
};

export default SignatureCanvas;
