import { useEffect, useRef } from 'react';
import { CrossButton } from './CrossButton';
import { useHeaderHeight } from '../layout/HeaderHeightContext';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showClose?: boolean;
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
  xl: 'max-w-6xl',
};

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showClose = true,
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const { headerHeight } = useHeaderHeight();

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const overlayTop = headerHeight;
  const containerMaxHeight = `calc(100vh - ${headerHeight}px - 16px)`;

  return (
    <div
      ref={overlayRef}
      className="fixed left-0 right-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      style={{ top: overlayTop, bottom: 0 }}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        className={`
          bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-white/20 dark:border-white/10
          w-full ${sizeClasses[size]}
          overflow-hidden flex flex-col
          animate-in fade-in zoom-in-95 duration-200
        `}
        style={{ maxHeight: containerMaxHeight }}
      >
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate pr-4">
            {title}
          </h2>
          {showClose && <CrossButton onClick={onClose} />}
        </div>
        <div className="overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}
