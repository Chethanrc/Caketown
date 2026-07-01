/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tag, Percent, Gift, Coffee, GraduationCap, PlusCircle, 
  Trash2, Check, Copy, X, Sparkles, Megaphone, Info 
} from 'lucide-react';
import { Offer } from '../types';
import ConfirmationModal from './ConfirmationModal';
import { 
  subscribeOffers, 
  saveOffer, 
  deleteOffer 
} from '../lib/dbService';

interface OffersViewProps {
  isAdminActive?: boolean;
  onOpenAdmin?: () => void;
}

export default function OffersView({ isAdminActive = false, onOpenAdmin }: OffersViewProps) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'student' | 'combo' | 'celebration' | 'other'>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discount, setDiscount] = useState('');
  const [category, setCategory] = useState<'student' | 'combo' | 'celebration' | 'other'>('student');
  const [imageUrl, setImageUrl] = useState('');

  // Confirmation modal state
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    offerId: string;
    offerTitle: string;
  }>({
    isOpen: false,
    offerId: '',
    offerTitle: ''
  });

  // Preset images for quick select
  const PRESET_OFFER_IMAGES = [
    { url: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&q=80&w=600', label: 'Pastries & Macarons' },
    { url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600', label: 'Croissants & Breads' },
    { url: 'https://images.unsplash.com/photo-1558961309-dbdf07c6f064?auto=format&fit=crop&q=80&w=600', label: 'Celebration Cakes' },
    { url: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&q=80&w=600', label: 'Delicious Cupcakes' }
  ];

  // Load from Firestore
  useEffect(() => {
    const unsubscribe = subscribeOffers((firestoreOffers) => {
      setOffers(firestoreOffers);
    });
    return unsubscribe;
  }, []);

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !discount.trim()) {
      alert('Please fill out the title, description, and discount details.');
      return;
    }

    setIsSaving(true);
    try {
      const targetCategory = category;
      const newOffer: Offer = {
        id: 'off-' + Date.now(),
        title: title.trim(),
        description: description.trim(),
        discount: discount.trim(),
        category: targetCategory,
        isAvailable: true
      };

      if (imageUrl.trim()) {
        newOffer.image = imageUrl.trim();
      }

      await saveOffer(newOffer);

      // Reset Form
      setTitle('');
      setDescription('');
      setDiscount('');
      setCategory('student');
      setImageUrl('');
      setIsAdding(false);

      // Auto-switch filter tab to the category of the added offer so the user sees it immediately!
      if (selectedCategory !== 'all' && selectedCategory !== targetCategory) {
        setSelectedCategory(targetCategory);
      }

      // Dispatch global event so other components know (like admin panels if they exist)
      window.dispatchEvent(new Event('caketown_offers_updated'));
      alert('Offer published successfully!');
    } catch (err: any) {
      console.error('Failed to save offer:', err);
      alert('Failed to publish offer. Error: ' + (err.message || String(err)));
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveOffer = (id: string) => {
    const offer = offers.find(o => o.id === id);
    if (!offer) return;
    setConfirmConfig({
      isOpen: true,
      offerId: id,
      offerTitle: offer.title
    });
  };

  const handleConfirmRemove = async () => {
    const { offerId } = confirmConfig;
    await deleteOffer(offerId);
    window.dispatchEvent(new Event('caketown_offers_updated'));
  };

  const filteredOffers = offers.filter(offer => {
    if (selectedCategory === 'all') return true;
    return offer.category === selectedCategory;
  });

  const getCategoryIcon = (cat: 'student' | 'combo' | 'celebration' | 'other') => {
    switch (cat) {
      case 'student':
        return <GraduationCap className="h-4 w-4" />;
      case 'combo':
        return <Coffee className="h-4 w-4" />;
      case 'celebration':
        return <Gift className="h-4 w-4" />;
      default:
        return <Tag className="h-4 w-4" />;
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 border-b border-amber-100 pb-6 mb-8">
        <div>
          <div className="flex items-center gap-2 text-amber-600 mb-1.5">
            <Megaphone className="h-5 w-5 animate-bounce" />
            <span className="text-xs font-bold uppercase tracking-widest font-mono">Exclusive Bakery Deals</span>
          </div>
          <h2 className="font-serif text-3xl font-bold text-amber-950 sm:text-4xl">Special Offers & Combos</h2>
          <p className="mt-1.5 text-sm text-amber-800/80">
            Enjoy great savings at CakeTown with our special curated combos, student discounts, and celebration sweet packages.
          </p>
        </div>
        
        {isAdminActive && (
          <div className="flex flex-wrap gap-3">
            <button
              id="add-offer-btn"
              onClick={() => {
                if (!isAdding && selectedCategory !== 'all') {
                  setCategory(selectedCategory);
                }
                setIsAdding(!isAdding);
              }}
              className="flex items-center gap-2 rounded-full bg-amber-500 hover:bg-amber-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-amber-500/10 transition-all cursor-pointer"
            >
              {isAdding ? <X className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
              <span>{isAdding ? 'Close Form' : 'Create New Offer'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Add Offer Form (Admin Only) */}
      <AnimatePresence>
        {isAdminActive && isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-8"
          >
            <div className="bg-amber-50/40 rounded-3xl border border-amber-100 p-6 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-amber-950 mb-4 flex items-center gap-2">
                <Percent className="h-5 w-5 text-amber-600" />
                <span>Post a New Offer / Deal</span>
              </h3>

              <form onSubmit={handleAddOffer} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 space-y-4">
                  {/* Category Selection */}
                  <div>
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">Offer Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'student', label: 'Student Offer', icon: <GraduationCap className="h-3.5 w-3.5" /> },
                        { value: 'combo', label: 'Combo Deal', icon: <Coffee className="h-3.5 w-3.5" /> },
                        { value: 'celebration', label: 'Celebration', icon: <Gift className="h-3.5 w-3.5" /> },
                        { value: 'other', label: 'Other Offer', icon: <Tag className="h-3.5 w-3.5" /> }
                      ].map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setCategory(item.value as any)}
                          className={`flex items-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                            category === item.value
                              ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                              : 'bg-white border-amber-200 text-amber-900 hover:bg-amber-50/50'
                          }`}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preset Images */}
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-amber-900 uppercase tracking-wider">Quick Select Image Theme</span>
                    <div className="grid grid-cols-2 gap-2">
                      {PRESET_OFFER_IMAGES.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setImageUrl(preset.url)}
                          className={`h-16 rounded-xl overflow-hidden border-2 transition-all relative ${
                            imageUrl === preset.url ? 'border-amber-500 scale-[1.02] shadow-sm' : 'border-amber-100 hover:border-amber-300'
                          }`}
                        >
                          <img 
                            src={preset.url} 
                            alt={preset.label} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-black/40 py-0.5 text-center">
                            <span className="text-[8px] text-white font-semibold">{preset.label}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual Image URL */}
                  <div>
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">Custom Image URL</label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">Offer Title</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Back to School Dessert Bonanza"
                      className="w-full rounded-xl border border-amber-200 bg-white p-3 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">Discount Tag / Badge</label>
                    <input
                      type="text"
                      required
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      placeholder="e.g. 15% OFF, Buy 2 Get 1 Free, flat ₹50 OFF"
                      className="w-full rounded-xl border border-amber-200 bg-white p-3 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">Detailed Offer Terms & Description</label>
                    <textarea
                      required
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Specify what items are included, minimum order values, validation timing, and other important instructions..."
                      className="w-full rounded-xl border border-amber-200 bg-white p-3 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2 pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAdding(false)}
                      className="px-5 py-2.5 rounded-full border border-amber-200 text-xs font-bold text-amber-900 hover:bg-amber-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className={`px-6 py-2.5 rounded-full text-xs font-bold text-white uppercase tracking-wider shadow-md transition-all cursor-pointer ${
                        isSaving 
                          ? 'bg-amber-400 cursor-not-allowed shadow-none' 
                          : 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/15'
                      }`}
                    >
                      {isSaving ? 'Publishing...' : 'Publish Offer'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Categories Switch Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-amber-100 pb-4">
        {[
          { id: 'all', label: 'All Offers', icon: <Tag className="h-3.5 w-3.5" /> },
          { id: 'student', label: 'Student Offers', icon: <GraduationCap className="h-3.5 w-3.5" /> },
          { id: 'combo', label: 'Combo Offers', icon: <Coffee className="h-3.5 w-3.5" /> },
          { id: 'celebration', label: 'Celebrations', icon: <Gift className="h-3.5 w-3.5" /> },
          { id: 'other', label: 'Other Deals', icon: <Sparkles className="h-3.5 w-3.5" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedCategory(tab.id as any)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              selectedCategory === tab.id
                ? 'bg-amber-950 text-white shadow-sm shadow-amber-950/10'
                : 'bg-amber-50/55 text-amber-950 hover:bg-amber-100/60'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Grid List */}
      {filteredOffers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-amber-50/10 rounded-3xl border-2 border-dashed border-amber-100 p-8">
          <Percent className="h-12 w-12 text-amber-300 mb-3" />
          <h3 className="font-serif text-lg font-bold text-amber-950">No active offers found</h3>
          <p className="mt-1.5 text-xs text-amber-800/70 max-w-sm leading-relaxed mb-1">
            There are currently no active offers listed under this category. Please check back later or view our delicious menu items!
          </p>
          
          {isAdminActive ? (
            <button
              onClick={() => {
                if (selectedCategory !== 'all') {
                  setCategory(selectedCategory);
                }
                setIsAdding(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mt-4 flex items-center gap-2 rounded-full bg-amber-500 hover:bg-amber-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-amber-500/10 transition-all cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create New Offer</span>
            </button>
          ) : (
            onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="mt-4 flex items-center gap-2 rounded-full bg-amber-950 hover:bg-amber-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all cursor-pointer"
              >
                <PlusCircle className="h-4 w-4 text-amber-400" />
                <span>Unlock Admin & Add Offer</span>
              </button>
            )
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredOffers.map((offer) => (
              <motion.div
                key={offer.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-amber-100 bg-white hover:border-amber-300 hover:shadow-xl hover:shadow-amber-950/[0.02] transition-all relative"
              >
                {/* Image Section */}
                <div className="relative aspect-video overflow-hidden bg-amber-50/40">
                  {offer.image ? (
                    <img
                      src={offer.image}
                      alt={offer.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-all duration-700 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="h-full w-full bg-amber-100/40 flex items-center justify-center p-6 text-center">
                      <Percent className="h-10 w-10 sm:h-12 sm:w-12 text-amber-300" />
                    </div>
                  )}

                  {/* Category Tag Overlay */}
                  <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10 flex items-center gap-1 sm:gap-1.5 rounded-full bg-amber-950/80 backdrop-blur-md px-2 py-0.5 sm:px-3.5 sm:py-1.5 text-[8px] sm:text-[10px] font-bold text-amber-50 uppercase tracking-widest">
                    {getCategoryIcon(offer.category)}
                    <span>{offer.category}</span>
                  </div>

                  {/* Absolute Badge for Discount percentage */}
                  <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 z-10 bg-rose-500 text-white font-bold text-[9px] sm:text-xs uppercase tracking-wider px-2 py-0.5 sm:px-3.5 sm:py-1.5 rounded-full shadow-md shadow-rose-950/15">
                    {offer.discount}
                  </div>

                  {/* Admin Deletion Action */}
                  {isAdminActive && (
                    <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-20">
                      <button
                        onClick={() => handleRemoveOffer(offer.id)}
                        className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-950/20 opacity-90 hover:opacity-100 transition-all transform hover:scale-110 active:scale-95 cursor-pointer"
                        title="Delete this offer"
                      >
                        <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Content Section */}
                <div className="flex flex-1 flex-col p-3.5 sm:p-6">
                  <div className="flex-1 space-y-1.5 sm:space-y-2">
                    <h4 className="font-serif text-sm sm:text-lg font-bold text-amber-950 leading-snug line-clamp-1">
                      {offer.title}
                    </h4>
                    <p className="text-[10px] sm:text-xs text-amber-900/75 leading-relaxed line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem]">
                      {offer.description}
                    </p>
                  </div>

                  <div className="mt-3 sm:mt-5 bg-amber-50/30 border border-amber-100/40 rounded-xl p-2 sm:p-3 flex items-center gap-1.5 sm:gap-2">
                    <Tag className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span className="text-[8px] sm:text-[10px] font-bold text-amber-800/80 uppercase tracking-wide">
                      Applied at checkout counter!
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Sweet Promo Banner */}
      <div className="mt-12 bg-amber-50 rounded-2xl border border-amber-100 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 leading-relaxed">
          <p className="font-bold mb-0.5">Bakery Deal Guidelines</p>
          <p className="opacity-80">
            Student deals are only valid on individual counter selections with active student ID presentation. Combo offers cannot be paired with other celebratory cake bookings. Custom designs must be booked at least <strong className="text-amber-900 font-bold">3 days in advance</strong>. For custom bulk pricing, feel free to contact us at <strong className="text-amber-900 font-bold">9900400808 / 9663962186</strong>.
          </p>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmRemove}
        title="Delete Offer"
        message={`Are you sure you want to delete the offer "${confirmConfig.offerTitle}"? This cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </section>
  );
}
