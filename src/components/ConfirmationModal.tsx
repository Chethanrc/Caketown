import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Delete",
  cancelText = "Cancel"
}: ConfirmationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-amber-950/55 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ scale: 0.95, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-amber-200/30 bg-gradient-to-b from-amber-50 to-white p-6 text-center shadow-2xl"
          >
            {/* Top decorative bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-red-500" />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 rounded-full p-1 text-amber-900/40 hover:bg-amber-100/50 hover:text-amber-900/70 transition-all"
              aria-label="Close confirmation dialog"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Icon & Message */}
            <div className="flex flex-col items-center space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 shadow-inner">
                <AlertTriangle className="h-5 w-5" />
              </div>
              
              <h3 className="font-serif text-lg font-bold text-amber-950">
                {title}
              </h3>
              
              <p className="font-sans text-xs text-amber-900/75 leading-relaxed px-2">
                {message}
              </p>

              {/* Actions */}
              <div className="flex w-full gap-3 pt-4">
                <button
                  onClick={onClose}
                  className="flex-1 rounded-full border border-amber-200 bg-white py-2.5 font-sans text-xs font-bold text-amber-950 hover:bg-amber-100/50 active:scale-95 transition-all"
                >
                  {cancelText}
                </button>
                
                <button
                  onClick={() => {
                    onConfirm();
                    onClose();
                  }}
                  className="flex-1 rounded-full bg-red-600 py-2.5 font-sans text-xs font-bold text-white hover:bg-red-700 active:scale-95 transition-all shadow-md shadow-red-600/10"
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
