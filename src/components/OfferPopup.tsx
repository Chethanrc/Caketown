import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Tag, X, Sparkles, Percent, Calendar, ArrowRight, Gift, Coffee, GraduationCap } from 'lucide-react';
import { Offer } from '../types';

interface OfferPopupProps {
  onExploreOffers: () => void;
  isAdminOpen: boolean;
  offers: Offer[];
}

export default function OfferPopup({ onExploreOffers, isAdminOpen, offers }: OfferPopupProps) {
  const [activePopupOffer, setActivePopupOffer] = useState<Offer | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [dismissedOfferIds, setDismissedOfferIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isAdminOpen || !offers || offers.length === 0) {
      setIsOpen(false);
      setActivePopupOffer(null);
      return;
    }

    const popupOffer = offers.find(o => (o.popupOnVisit === true || o.popupOnVisit === 'true') && o.isAvailable);
    
    if (popupOffer) {
      if (!dismissedOfferIds[popupOffer.id]) {
        setActivePopupOffer(popupOffer);
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    } else {
      setIsOpen(false);
      setActivePopupOffer(null);
    }
  }, [offers, isAdminOpen, dismissedOfferIds]);

  const handleClose = () => {
    if (activePopupOffer) {
      setDismissedOfferIds(prev => ({ ...prev, [activePopupOffer.id]: true }));
    }
    setIsOpen(false);
  };

  const handleAction = () => {
    handleClose();
    onExploreOffers();
  };

  const getCategoryIcon = (cat: 'student' | 'combo' | 'celebration' | 'other') => {
    switch (cat) {
      case 'student':
        return <GraduationCap className="h-5 w-5 text-amber-600" />;
      case 'combo':
        return <Coffee className="h-5 w-5 text-amber-600" />;
      case 'celebration':
        return <Gift className="h-5 w-5 text-amber-600" />;
      default:
        return <Tag className="h-5 w-5 text-amber-600" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && activePopupOffer && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-amber-950/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 26 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-amber-200/30 bg-gradient-to-b from-amber-50 to-white shadow-2xl"
          >
            {/* Top decorative badge */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600" />

            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-md text-amber-900 border border-amber-100 hover:bg-amber-100/50 transition-all hover:scale-110 active:scale-95"
              aria-label="Close offer popup"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Content layout */}
            <div className="flex flex-col">
              {/* Offer Image banner */}
              {activePopupOffer.image ? (
                <div className="relative h-48 w-full overflow-hidden bg-amber-100/30">
                  <img
                    src={activePopupOffer.image}
                    alt={activePopupOffer.title}
                    className="h-full w-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  
                  {/* Category overlay */}
                  <div className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-amber-950/80 backdrop-blur-md px-3 py-1 text-[10px] font-bold text-white uppercase tracking-widest">
                    {getCategoryIcon(activePopupOffer.category)}
                    <span>{activePopupOffer.category} Offer</span>
                  </div>
                </div>
              ) : (
                <div className="h-28 w-full bg-gradient-to-br from-amber-100/40 to-amber-50 flex items-center justify-center relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
                    {getCategoryIcon(activePopupOffer.category)}
                  </div>
                  {/* Category overlay */}
                  <div className="absolute bottom-3 left-4 flex items-center gap-1.5 rounded-full bg-amber-950/80 px-3 py-1 text-[10px] font-bold text-white uppercase tracking-widest">
                    <span>{activePopupOffer.category} Offer</span>
                  </div>
                </div>
              )}

              {/* Main Text Content */}
              <div className="p-6 md:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600 border border-rose-100">
                    <Percent className="h-3.5 w-3.5" />
                    <span>{activePopupOffer.discount}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700/80 uppercase tracking-widest">
                    <Sparkles className="h-3 w-3 text-amber-500 fill-amber-500" />
                    Featured Deal
                  </span>
                </div>

                <h3 className="font-serif text-2xl font-bold text-amber-950 leading-tight">
                  {activePopupOffer.title}
                </h3>

                <p className="font-sans text-xs md:text-sm leading-relaxed text-amber-900/80">
                  {activePopupOffer.description}
                </p>

                {/* Info Card */}
                <div className="rounded-2xl border border-amber-200/50 bg-amber-50/30 p-3.5 flex items-start gap-2.5">
                  <Calendar className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-[11px] text-amber-900/70 leading-relaxed">
                    <p className="font-bold text-amber-950">How to claim this offer:</p>
                    <p>Simply mention this offer at our bakery billing counter to avail of your sweet discount!</p>
                  </div>
                </div>

                {/* Primary Button */}
                <button
                  onClick={handleAction}
                  className="group flex w-full items-center justify-center gap-2 rounded-full bg-amber-600 hover:bg-amber-700 py-3.5 px-6 font-sans text-sm font-semibold text-white shadow-lg shadow-amber-600/20 transition-all hover:scale-[1.01]"
                >
                  <span>Explore All Offers</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
