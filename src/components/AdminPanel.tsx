/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem, BakeryPhoto, Offer } from '../types';
import ConfirmationModal from './ConfirmationModal';
import { 
  subscribeOffers, 
  saveOffer, 
  deleteOffer 
} from '../lib/dbService';
import { 
  X, Lock, ShieldCheck, Plus, Pencil, Trash2, Check, AlertCircle, RotateCcw, 
  HelpCircle, Eye, EyeOff, Sparkles, Image as ImageIcon, PlusCircle,
  MessageSquare, Phone, Mail, Calendar, Percent, Tag, GraduationCap, Coffee, Gift, Copy,
  Megaphone
} from 'lucide-react';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  items: MenuItem[];
  photos: BakeryPhoto[];
  categories: string[];
  onAddCategory: (category: string) => void;
  onDeleteCategory: (category: string) => void;
  onSaveItem: (item: MenuItem) => void;
  onDeleteItem: (id: string) => void;
  onSavePhoto: (photo: BakeryPhoto) => void;
  onDeletePhoto: (id: string) => void;
  onResetDefaults: () => void;
  editingItem: MenuItem | null;
  setEditingItem: (item: MenuItem | null) => void;
  isAuthorized: boolean;
  setIsAuthorized: (auth: boolean) => void;
  defaultTab?: 'menu' | 'offers' | 'photos' | 'settings' | 'offers';
}

const SAMPLE_IMAGES = [
  { label: 'Belgian Cake', url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=600' },
  { label: 'Sweet Strawberry', url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&q=80&w=600' },
  { label: 'Pastel Party', url: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&q=80&w=600' },
  { label: 'Chocolate Cupcakes', url: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&q=80&w=600' },
  { label: 'Caramel Cupcakes', url: 'https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&q=80&w=600' },
  { label: 'Fresh Macarons', url: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&q=80&w=600' },
  { label: 'Golden Croissants', url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600' },
  { label: 'Warm Sourdough', url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600' }
];

export default function AdminPanel({
  isOpen,
  onClose,
  items,
  photos,
  categories,
  onAddCategory,
  onDeleteCategory,
  onSaveItem,
  onDeleteItem,
  onSavePhoto,
  onDeletePhoto,
  onResetDefaults,
  editingItem,
  setEditingItem,
  isAuthorized,
  setIsAuthorized,
  defaultTab
}: AdminPanelProps) {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'menu' | 'offers' | 'photos' | 'settings'>('menu');

  // Non-blocking custom confirm state
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    type: 'offer' | 'category' | 'reset';
    id: string;
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: 'offer',
    id: '',
    title: '',
    message: ''
  });

  // Offers states
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isOfferFormOpen, setIsOfferFormOpen] = useState(false);
  const [offerId, setOfferId] = useState('');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDescription, setOfferDescription] = useState('');
  const [offerDiscount, setOfferDiscount] = useState('');
  const [offerCategory, setOfferCategory] = useState<'student' | 'combo' | 'celebration' | 'other'>('student');
  const [offerImage, setOfferImage] = useState('');
  const [offerPopupOnVisit, setOfferPopupOnVisit] = useState(false);
  const [isSavingOffer, setIsSavingOffer] = useState(false);

  // Load and sync offers in real-time
  useEffect(() => {
    const unsubscribe = subscribeOffers((firestoreOffers) => {
      setOffers(firestoreOffers);
    });
    return unsubscribe;
  }, []);

  const resetOfferForm = () => {
    setOfferId('');
    setOfferTitle('');
    setOfferDescription('');
    setOfferDiscount('');
    setOfferCategory('student');
    setOfferImage('');
    setOfferPopupOnVisit(false);
    setIsOfferFormOpen(false);
  };

  const handleSaveOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim() || !offerDescription.trim() || !offerDiscount.trim()) {
      alert('Please fill out the title, description, and discount details.');
      return;
    }

    setIsSavingOffer(true);
    try {
      const targetId = offerId || 'off-' + Date.now();
      const savePromise: Promise<void>[] = [];

      const currentOffer: Offer = {
        id: targetId,
        title: offerTitle.trim(),
        description: offerDescription.trim(),
        discount: offerDiscount.trim(),
        category: offerCategory,
        isAvailable: true,
        popupOnVisit: offerPopupOnVisit
      };

      if (offerImage.trim()) {
        currentOffer.image = offerImage.trim();
      }

      savePromise.push(saveOffer(currentOffer));

      // If this offer is set to show as a popup, deactivate popup status on all other offers in Firestore
      if (offerPopupOnVisit) {
        offers.forEach(o => {
          if (o.id !== targetId && (o.popupOnVisit === true || o.popupOnVisit === 'true')) {
            savePromise.push(saveOffer({ ...o, popupOnVisit: false }));
          }
        });
      }

      await Promise.all(savePromise);
      window.dispatchEvent(new Event('caketown_offers_updated'));
      alert(offerId ? 'Offer updated successfully!' : 'Offer published successfully!');
      resetOfferForm();
    } catch (err: any) {
      console.error('Failed to save offer:', err);
      alert('Failed to publish offer. Error: ' + (err.message || String(err)));
    } finally {
      setIsSavingOffer(false);
    }
  };

  const handleDeleteOffer = (id: string) => {
    const offer = offers.find(o => o.id === id);
    if (!offer) return;
    setConfirmConfig({
      isOpen: true,
      type: 'offer',
      id: id,
      title: 'Delete Offer',
      message: `Are you sure you want to delete the offer "${offer.title}"?`
    });
  };

  const handleConfirmAction = async () => {
    const { type, id } = confirmConfig;
    if (type === 'offer') {
      await deleteOffer(id);
      window.dispatchEvent(new Event('caketown_offers_updated'));
    } else if (type === 'category') {
      onDeleteCategory(id);
    } else if (type === 'reset') {
      onResetDefaults();
    }
  };

  const handleEditOffer = (offer: Offer) => {
    setOfferId(offer.id);
    setOfferTitle(offer.title);
    setOfferDescription(offer.description);
    setOfferDiscount(offer.discount);
    setOfferCategory(offer.category);
    setOfferImage(offer.image || '');
    setOfferPopupOnVisit(offer.popupOnVisit === true || offer.popupOnVisit === 'true');
    setIsOfferFormOpen(true);
  };

  // Sync defaultTab when panel opens
  useEffect(() => {
    if (isOpen && defaultTab) {
      setActiveTab(defaultTab as any);
    }
  }, [isOpen, defaultTab]);

  // Dynamic inline category states
  const [newCatMenu, setNewCatMenu] = useState('');
  const [newCatPhoto, setNewCatPhoto] = useState('');
  const [newCatSettings, setNewCatSettings] = useState('');
  const [isAddingCategoryMenu, setIsAddingCategoryMenu] = useState(false);
  const [isAddingCategoryPhoto, setIsAddingCategoryPhoto] = useState(false);

  // Form states for adding/editing menu items
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [itemId, setItemId] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('Cakes');
  const [itemDescription, setItemDescription] = useState('');
  const [itemImage, setItemImage] = useState('');
  const [itemAvailable, setItemAvailable] = useState(true);
  const [itemPopular, setItemPopular] = useState(false);

  // Form states for adding photos
  const [isPhotoFormOpen, setIsPhotoFormOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoCategory, setPhotoCategory] = useState('Cakes');

  // Handle Passcode Unlock
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === 'Radhadimpu' ) {
      setIsAuthorized(true);
      setAuthError('');
    } else {
      setAuthError('Incorrect passcode.');
    }
  };

  // Pre-fill form if editingItem is provided
  useEffect(() => {
    if (editingItem) {
      setItemId(editingItem.id);
      setItemName(editingItem.name);
      setItemPrice(editingItem.price.toString());
      setItemCategory(editingItem.category);
      setItemDescription(editingItem.description);
      setItemImage(editingItem.image);
      setItemAvailable(editingItem.isAvailable);
      setItemPopular(!!editingItem.isPopular);
      setIsFormOpen(true);
      setActiveTab('menu');
    }
  }, [editingItem]);

  // Reset menu form states
  const resetMenuForm = () => {
    setItemId('');
    setItemName('');
    setItemPrice('');
    setItemCategory('Cakes');
    setItemDescription('');
    setItemImage('');
    setItemAvailable(true);
    setItemPopular(false);
    setIsFormOpen(false);
    setEditingItem(null);
  };

  // Save Menu Item
  const handleSaveItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName || !itemPrice || isNaN(parseFloat(itemPrice))) {
      alert('Please provide a valid item name and numeric price.');
      return;
    }

    const newItem: MenuItem = {
      id: itemId || Math.random().toString(36).substring(2, 9),
      name: itemName,
      price: parseFloat(itemPrice),
      category: itemCategory,
      description: itemDescription,
      image: itemImage || 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600',
      isAvailable: itemAvailable,
      isPopular: itemPopular
    };

    onSaveItem(newItem);
    resetMenuForm();
  };

  // Reset photo form states
  const resetPhotoForm = () => {
    setPhotoUrl('');
    setPhotoCaption('');
    setPhotoCategory('Cakes');
    setIsPhotoFormOpen(false);
  };

  // Save Bakery Photo
  const handleSavePhotoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoUrl) {
      alert('Please fill out the image URL.');
      return;
    }

    const newPhoto: BakeryPhoto = {
      id: Math.random().toString(36).substring(2, 9),
      url: photoUrl,
      caption: 'Gallery Photo',
      category: 'Cakes'
    };

    onSavePhoto(newPhoto);
    resetPhotoForm();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-amber-950/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer / Modal Container */}
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <motion.div 
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-screen max-w-xl bg-white shadow-2xl flex flex-col h-full"
        >
          {/* Header */}
          <div className="border-b border-amber-100 bg-amber-50/50 px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-600 text-white shadow">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-amber-950">CakeTown Admin Console</h2>
                <p className="text-[11px] text-amber-800 font-semibold tracking-wide uppercase">Menu & Price Live-Updates</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="rounded-full p-2 text-amber-900/75 hover:bg-amber-100/50 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Authorization Check */}
          {!isAuthorized ? (
            <div className="flex-1 overflow-y-auto px-6 py-12 flex flex-col items-center justify-center text-center">
              <div className="h-14 w-14 rounded-full bg-amber-50 flex items-center justify-center mb-4">
                <Lock className="h-6 w-6 text-amber-600" />
              </div>
              <h3 className="font-serif text-xl font-bold text-amber-950">Unlock Admin Panel</h3>
              <p className="mt-2 text-sm text-amber-800/80 max-w-sm">
                Enter the passcode to gain editing capabilities for items, pricing, and photo listings.
              </p>

              {/* Unlock Form */}
              <form onSubmit={handleUnlock} className="mt-8 w-full max-w-sm space-y-4">
                <div className="relative">
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    placeholder="Enter admin passcode"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="w-full rounded-full border border-amber-200 px-5 py-3 text-sm text-center font-sans tracking-wide text-amber-950 shadow-sm focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode(!showPasscode)}
                    className="absolute inset-y-0 right-4 flex items-center text-amber-700 hover:text-amber-900"
                  >
                    {showPasscode ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>

                {authError && (
                  <p className="text-xs font-semibold text-red-600 flex items-center justify-center gap-1.5 bg-red-50 py-2 rounded-lg">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-amber-800 py-3 text-sm font-semibold text-white shadow-md hover:bg-amber-900 transition-colors"
                >
                  Confirm Passcode
                </button>


              </form>
            </div>
          ) : (
            /* Authorized CMS Console */
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Tab Navigation */}
              <div className="bg-amber-50/30 border-b border-amber-100 px-6 py-2 flex gap-4 text-sm font-medium overflow-x-auto scrollbar-none">
                <button
                  onClick={() => { setActiveTab('menu'); resetMenuForm(); }}
                  className={`py-2 border-b-2 px-1 whitespace-nowrap transition-all ${
                    activeTab === 'menu' 
                      ? 'border-amber-800 text-amber-900 font-bold' 
                      : 'border-transparent text-amber-800/60 hover:text-amber-800'
                  }`}
                >
                  Bakery Menu ({items.length})
                </button>
                <button
                  onClick={() => { setActiveTab('offers'); resetOfferForm(); }}
                  className={`py-2 border-b-2 px-1 whitespace-nowrap transition-all ${
                    activeTab === 'offers' 
                      ? 'border-amber-800 text-amber-900 font-bold' 
                      : 'border-transparent text-amber-800/60 hover:text-amber-800'
                  }`}
                >
                  Active Offers ({offers.length})
                </button>
                <button
                  onClick={() => { setActiveTab('photos'); resetPhotoForm(); }}
                  className={`py-2 border-b-2 px-1 whitespace-nowrap transition-all ${
                    activeTab === 'photos' 
                      ? 'border-amber-800 text-amber-900 font-bold' 
                      : 'border-transparent text-amber-800/60 hover:text-amber-800'
                  }`}
                >
                  Gallery Photos ({photos.length})
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`py-2 border-b-2 px-1 whitespace-nowrap transition-all ${
                    activeTab === 'settings' 
                      ? 'border-amber-800 text-amber-900 font-bold' 
                      : 'border-transparent text-amber-800/60 hover:text-amber-800'
                  }`}
                >
                  System Settings
                </button>
              </div>

              {/* Main Content Area */}
              <div className="flex-1 overflow-y-auto p-6">
                
                {/* 1. Menu Items Manager */}
                {activeTab === 'menu' && (
                  <div className="space-y-6">
                    {/* Add Item form toggler */}
                    {!isFormOpen ? (
                      <button
                        onClick={() => setIsFormOpen(true)}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/20 py-4 font-sans text-sm font-semibold text-amber-950 hover:bg-amber-50 hover:border-amber-400 transition-all duration-200"
                      >
                        <PlusCircle className="h-5 w-5 text-amber-600" />
                        <span>Add New Menu Item</span>
                      </button>
                    ) : (
                      /* Add/Edit Form */
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-amber-50/40 rounded-3xl border border-amber-100 p-5 space-y-4"
                      >
                        <h3 className="font-serif text-base font-bold text-amber-950 flex items-center justify-between">
                          <span>{itemId ? 'Edit Menu Product' : 'Create New Menu Product'}</span>
                          <button 
                            type="button" 
                            onClick={resetMenuForm}
                            className="text-amber-800/60 hover:text-amber-800 text-xs font-sans font-semibold underline"
                          >
                            Cancel
                          </button>
                        </h3>

                        <form onSubmit={handleSaveItemSubmit} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-amber-900 mb-1.5">Product Name</label>
                              <input
                                type="text"
                                required
                                value={itemName}
                                onChange={(e) => setItemName(e.target.value)}
                                className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                                placeholder="e.g. Lemon Blueberry Tart"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-amber-900 mb-1.5">Price (₹ INR)</label>
                              <input
                                type="number"
                                step="1"
                                required
                                value={itemPrice}
                                onChange={(e) => setItemPrice(e.target.value)}
                                className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                                placeholder="e.g. 250"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs font-semibold text-amber-900">Category</label>
                                <button
                                  type="button"
                                  onClick={() => setIsAddingCategoryMenu(!isAddingCategoryMenu)}
                                  className="text-[10px] font-bold text-amber-700 hover:text-amber-900 flex items-center gap-0.5 underline"
                                >
                                  {isAddingCategoryMenu ? 'Cancel' : '+ New Category'}
                                </button>
                              </div>

                              {isAddingCategoryMenu ? (
                                <div className="flex gap-1.5">
                                  <input
                                    type="text"
                                    placeholder="New category..."
                                    value={newCatMenu}
                                    onChange={(e) => setNewCatMenu(e.target.value)}
                                    className="flex-grow rounded-xl border border-amber-200 bg-white p-2 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const trimmed = newCatMenu.trim();
                                      if (trimmed) {
                                        onAddCategory(trimmed);
                                        setItemCategory(trimmed);
                                        setNewCatMenu('');
                                        setIsAddingCategoryMenu(false);
                                      }
                                    }}
                                    className="rounded-xl bg-amber-800 px-3 text-xs font-bold text-white hover:bg-amber-900 transition-colors"
                                  >
                                    Add
                                  </button>
                                </div>
                              ) : (
                                <select
                                  value={itemCategory}
                                  onChange={(e) => setItemCategory(e.target.value)}
                                  className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                                >
                                  {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                  ))}
                                </select>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 pt-6 pl-2">
                              <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-950 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={itemAvailable}
                                  onChange={(e) => setItemAvailable(e.target.checked)}
                                  className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                                />
                                <span>In Stock</span>
                              </label>

                              <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-950 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={itemPopular}
                                  onChange={(e) => setItemPopular(e.target.checked)}
                                  className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                                />
                                <span className="flex items-center gap-0.5 text-amber-800">
                                  <Sparkles className="h-3 w-3 text-amber-500 fill-amber-500" /> Popular
                                </span>
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-amber-900 mb-1.5">Description</label>
                            <textarea
                              value={itemDescription}
                              onChange={(e) => setItemDescription(e.target.value)}
                              rows={2}
                              className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                              placeholder="Describe the flavors, size, ingredients..."
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-amber-900 mb-1">Image URL</label>
                            <input
                              type="url"
                              value={itemImage}
                              onChange={(e) => setItemImage(e.target.value)}
                              className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                              placeholder="Paste a direct image URL (Unsplash or similar)"
                            />
                            
                            {/* Unsplash Shortcuts */}
                            <div className="mt-2">
                              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-1">Or Pick standard Bakery Photo:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {SAMPLE_IMAGES.map((img) => (
                                  <button
                                    key={img.label}
                                    type="button"
                                    onClick={() => setItemImage(img.url)}
                                    className={`px-2 py-1 rounded text-[10px] font-medium border transition-all ${
                                      itemImage === img.url 
                                        ? 'bg-amber-800 text-white border-amber-800' 
                                        : 'bg-white text-amber-900 border-amber-100 hover:bg-amber-50'
                                    }`}
                                  >
                                    {img.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="w-full rounded-full bg-amber-800 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-amber-950 transition-colors shadow-sm"
                          >
                            {itemId ? 'Save Changes' : 'Create Product'}
                          </button>
                        </form>
                      </motion.div>
                    )}

                    {/* Menu list with quick edits */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800/80">Current Menu Offerings</h4>
                      
                      {items.map((item) => (
                        <div 
                          key={item.id}
                          className="flex items-center justify-between gap-4 rounded-2xl border border-amber-100 p-3.5 hover:border-amber-200 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="h-11 w-11 rounded-xl object-cover border border-amber-50"
                            />
                            <div className="min-w-0">
                              <p className="font-serif text-sm font-bold text-amber-950 truncate">{item.name}</p>
                              <p className="font-sans text-xs text-amber-800 font-semibold flex items-center gap-2">
                                <span>₹{item.price.toLocaleString('en-IN')}</span>
                                <span className="text-[10px] text-amber-700/60 uppercase">{item.category}</span>
                                {item.isPopular && <Sparkles className="h-3 w-3 text-amber-500 fill-amber-500 shrink-0" />}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => setEditingItem(item)}
                              className="rounded-full p-2 text-amber-800 hover:bg-amber-50 hover:text-amber-950 transition-colors"
                              title="Edit Item"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => onDeleteItem(item.id)}
                              className="rounded-full p-2 text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                              title="Delete Item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 1.5. Offers Manager */}
                {activeTab === 'offers' && (
                  <div className="space-y-6">
                    {/* Add Offer form toggler */}
                    {!isOfferFormOpen ? (
                      <button
                        onClick={() => setIsOfferFormOpen(true)}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/20 py-4 font-sans text-sm font-semibold text-amber-950 hover:bg-amber-50 hover:border-amber-400 transition-all duration-200"
                      >
                        <PlusCircle className="h-5 w-5 text-amber-600" />
                        <span>Add New Offer</span>
                      </button>
                    ) : (
                      /* Add/Edit Form */
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-amber-50/40 rounded-3xl border border-amber-100 p-5 space-y-4"
                      >
                        <h3 className="font-serif text-base font-bold text-amber-950 flex items-center justify-between">
                          <span>{offerId ? 'Edit Offer Info' : 'Create New Offer'}</span>
                          <button 
                            type="button" 
                            onClick={resetOfferForm}
                            className="text-amber-800/60 hover:text-amber-800 text-xs font-sans font-semibold underline"
                          >
                            Cancel
                          </button>
                        </h3>

                        <form onSubmit={handleSaveOfferSubmit} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-amber-900 mb-1.5">Offer Title</label>
                              <input
                                type="text"
                                required
                                value={offerTitle}
                                onChange={(e) => setOfferTitle(e.target.value)}
                                className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                                placeholder="e.g. Student Weekend Sweet Delight"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-amber-900 mb-1.5">Discount/Badge Text</label>
                              <input
                                type="text"
                                required
                                value={offerDiscount}
                                onChange={(e) => setOfferDiscount(e.target.value)}
                                className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                                placeholder="e.g. 15% OFF, BUY 1 GET 1"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-amber-900 mb-1.5">Category</label>
                            <select
                              value={offerCategory}
                              onChange={(e) => setOfferCategory(e.target.value as any)}
                              className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                            >
                              <option value="student">Student Offers</option>
                              <option value="combo">Combo Offers</option>
                              <option value="celebration">Celebration Offers</option>
                              <option value="other">Other Exciting Offers</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-amber-900 mb-1.5">Offer Details/Description</label>
                            <textarea
                              required
                              value={offerDescription}
                              onChange={(e) => setOfferDescription(e.target.value)}
                              rows={2}
                              className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                              placeholder="Describe the terms, inclusions, or details of the promotion..."
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-amber-900 mb-1">Image URL (Optional)</label>
                            <input
                              type="url"
                              value={offerImage}
                              onChange={(e) => setOfferImage(e.target.value)}
                              className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                              placeholder="Paste a direct image URL for the offer card"
                            />
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <label className="flex items-center gap-2 text-xs font-semibold text-amber-950 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={offerPopupOnVisit}
                                onChange={(e) => setOfferPopupOnVisit(e.target.checked)}
                                className="rounded border-amber-300 text-amber-600 focus:ring-amber-500 h-4 w-4"
                              />
                              <span className="flex items-center gap-1">
                                <Megaphone className="h-3.5 w-3.5 text-amber-600" />
                                Show as Popup on Website Visit (only one offer active)
                              </span>
                            </label>
                          </div>

                          <button
                            type="submit"
                            disabled={isSavingOffer}
                            className={`w-full rounded-full py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors shadow-sm ${
                              isSavingOffer 
                                ? 'bg-amber-800/50 cursor-not-allowed' 
                                : 'bg-amber-800 hover:bg-amber-950'
                            }`}
                          >
                            {isSavingOffer 
                              ? 'Publishing...' 
                              : (offerId ? 'Save Changes' : 'Publish Offer')}
                          </button>
                        </form>
                      </motion.div>
                    )}

                    {/* Offers List */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800/80">Current Active Offers</h4>
                      
                      {offers.length === 0 ? (
                        <p className="text-xs text-amber-800/60 italic py-4 text-center">No active offers found. Create one above to display it on the website!</p>
                      ) : (
                        offers.map((offer) => (
                          <div 
                            key={offer.id}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-amber-100 p-3.5 hover:border-amber-200 transition-colors bg-white shadow-sm"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="h-11 w-11 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 border border-amber-200 text-amber-800">
                                <Percent className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-serif text-sm font-bold text-amber-950 truncate flex items-center gap-2">
                                  <span>{offer.title}</span>
                                  <span className="inline-block bg-amber-100 text-amber-800 font-sans font-bold text-[9px] px-2 py-0.5 rounded-full uppercase shrink-0">
                                    {offer.discount}
                                  </span>
                                </p>
                                <p className="font-sans text-xs text-amber-800 font-semibold flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                                  <span className="text-[10px] text-amber-700/60 uppercase">Category: {offer.category}</span>
                                  <label className="inline-flex items-center gap-1 text-[10px] text-amber-900 font-bold bg-amber-50 px-2 py-0.5 rounded-lg cursor-pointer hover:bg-amber-100 border border-amber-200/50">
                                                                    <input
                                      type="checkbox"
                                      checked={offer.popupOnVisit === true || offer.popupOnVisit === 'true'}
                                      onChange={async (e) => {
                                        const isChecked = e.target.checked;
                                        const promises = offers.map(o => {
                                          if (o.id === offer.id) {
                                            return saveOffer({ ...o, popupOnVisit: isChecked });
                                          } else {
                                            // Only one popup at a time
                                            return isChecked ? saveOffer({ ...o, popupOnVisit: false }) : Promise.resolve();
                                          }
                                        });
                                        await Promise.all(promises);
                                        window.dispatchEvent(new Event('caketown_offers_updated'));
                                      }}
                                      className="rounded border-amber-300 text-amber-600 focus:ring-amber-500 h-3 w-3"
                                    />
                                    <span>Popup on Visit</span>
                                  </label>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => handleEditOffer(offer)}
                                className="rounded-full p-2 text-amber-800 hover:bg-amber-50 hover:text-amber-950 transition-colors"
                                title="Edit Offer"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteOffer(offer.id)}
                                className="rounded-full p-2 text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                                title="Delete Offer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* 2. Photo Gallery Manager */}
                {activeTab === 'photos' && (
                  <div className="space-y-6">
                    {/* Add Photo triggers */}
                    {!isPhotoFormOpen ? (
                      <button
                        onClick={() => setIsPhotoFormOpen(true)}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/20 py-4 font-sans text-sm font-semibold text-amber-950 hover:bg-amber-50 hover:border-amber-400 transition-all duration-200"
                      >
                        <ImageIcon className="h-5 w-5 text-amber-600" />
                        <span>Upload Gallery Photo</span>
                      </button>
                    ) : (
                      /* Photo Upload Form */
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-amber-50/40 rounded-3xl border border-amber-100 p-5 space-y-4"
                      >
                        <h3 className="font-serif text-base font-bold text-amber-950 flex items-center justify-between">
                          <span>Upload Gallery Photo</span>
                          <button 
                            type="button" 
                            onClick={resetPhotoForm}
                            className="text-amber-800/60 hover:text-amber-800 text-xs font-sans font-semibold underline"
                          >
                            Cancel
                          </button>
                        </h3>

                        <form onSubmit={handleSavePhotoSubmit} className="space-y-4">
                          <div>
                            <label className="block text-xs font-semibold text-amber-900 mb-1.5">Photo Image URL</label>
                            <input
                              type="url"
                              required
                              value={photoUrl}
                              onChange={(e) => setPhotoUrl(e.target.value)}
                              className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                              placeholder="Paste a direct Unsplash photo URL"
                            />

                            {/* Unsplash Quick Shortcuts */}
                            <div className="mt-2">
                              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-1">Or Quick Select Photo:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {SAMPLE_IMAGES.slice(0, 6).map((img) => (
                                  <button
                                    key={img.label}
                                    type="button"
                                    onClick={() => setPhotoUrl(img.url)}
                                    className={`px-2 py-1 rounded text-[10px] font-medium border transition-all ${
                                      photoUrl === img.url 
                                        ? 'bg-amber-800 text-white border-amber-800' 
                                        : 'bg-white text-amber-900 border-amber-100 hover:bg-amber-50'
                                    }`}
                                  >
                                    {img.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="w-full rounded-full bg-amber-800 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-amber-950 transition-colors shadow-sm"
                          >
                            Add to Gallery
                          </button>
                        </form>
                      </motion.div>
                    )}

                    {/* Photos list with delete */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800/80">Uploaded Gallery Photos</h4>
                      
                      {photos.map((photo) => (
                        <div 
                          key={photo.id}
                          className="flex items-center justify-between gap-4 rounded-2xl border border-amber-100 p-3.5 hover:border-amber-200 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={photo.url}
                              alt="Gallery Photo"
                              referrerPolicy="no-referrer"
                              className="h-12 w-12 rounded-xl object-cover border border-amber-50 shrink-0"
                            />
                          </div>

                          <button
                            onClick={() => onDeletePhoto(photo.id)}
                            className="rounded-full p-2 text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors shrink-0"
                            title="Delete Photo"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. General Settings Panel */}
                {activeTab === 'settings' && (
                  <div className="space-y-6">
                    {/* Category Management Card */}
                    <div className="rounded-3xl bg-white border border-amber-100 p-5 space-y-4 shadow-sm">
                      <div className="flex items-start gap-3 text-amber-900">
                        <PlusCircle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                        <div className="flex-grow">
                          <h4 className="font-serif font-bold text-sm text-amber-950">Manage Product Categories</h4>
                          <p className="text-xs text-amber-800/80 mt-1 leading-relaxed">
                            Create new custom categories or delete existing ones. All changes instantly update menu and photo gallery filters.
                          </p>
                        </div>
                      </div>

                      {/* Add Category Form */}
                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          const trimmed = newCatSettings.trim();
                          if (trimmed) {
                            onAddCategory(trimmed);
                            setNewCatSettings('');
                          }
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          placeholder="Type new category name..."
                          required
                          value={newCatSettings}
                          onChange={(e) => setNewCatSettings(e.target.value)}
                          className="flex-grow rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-amber-950 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-amber-800 hover:bg-amber-900 px-4 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
                        >
                          Add Category
                        </button>
                      </form>

                      {/* Categories list */}
                      <div className="flex flex-wrap gap-2 pt-2">
                        {categories.map((cat) => (
                          <span 
                            key={cat} 
                            className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-100/80 pl-3 pr-2 py-1 text-xs font-medium text-amber-900"
                          >
                            <span>{cat}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmConfig({
                                  isOpen: true,
                                  type: 'category',
                                  id: cat,
                                  title: 'Delete Category',
                                  message: `Are you sure you want to delete the "${cat}" category? Existing items in this category won't be deleted but will lose their filter tag.`
                                });
                              }}
                              className="rounded-full p-0.5 text-amber-700 hover:bg-amber-100 hover:text-amber-950 transition-colors"
                              title="Delete Category"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-3xl bg-amber-50 border border-amber-100 p-5 space-y-4">
                      <div className="flex items-start gap-3 text-amber-900">
                        <RotateCcw className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-serif font-bold text-sm text-amber-950">Reset Default Content</h4>
                          <p className="text-xs text-amber-800/80 mt-1 leading-relaxed">
                            Have you deleted items or made test changes that you'd like to revert? You can reset CakeTown back to its initial curated default set of cakes, prices, and high-quality photography at any time.
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setConfirmConfig({
                            isOpen: true,
                            type: 'reset',
                            id: 'all',
                            title: 'Reset Defaults',
                            message: 'Are you sure you want to reset all menu items, prices, and photos back to the original defaults? This will erase custom entries.'
                          });
                        }}
                        className="flex items-center justify-center gap-2 rounded-full border border-amber-800 px-5 py-2.5 text-xs font-bold text-amber-900 bg-white hover:bg-amber-100 transition-all cursor-pointer shadow-sm"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset to Curated Defaults</span>
                      </button>
                    </div>

                    <div className="rounded-3xl border border-dashed border-amber-200 p-5 text-xs text-amber-800 space-y-2">
                      <p className="font-bold">🖥️ Client-Side Persistent Store Info:</p>
                      <p className="leading-relaxed text-amber-800/80">
                        Updates made here are actively preserved using the browser's high-speed local storage. This guarantees that your changes persist securely across sessions and page refreshes.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* Console Status Footer */}
              <div className="border-t border-amber-100 bg-amber-50/30 px-6 py-4 flex items-center justify-between text-xs font-semibold text-amber-900">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Authorized Administrator Session</span>
                </div>
                <button
                  onClick={() => setIsAuthorized(false)}
                  className="text-amber-800 hover:text-amber-950 underline"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmAction}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.type === 'reset' ? 'Reset' : 'Delete'}
        cancelText="Cancel"
      />
    </div>
  );
}
