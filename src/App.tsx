/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import MenuView from './components/MenuView';
import PhotosView from './components/PhotosView';
import CelebrationView from './components/CelebrationView';
import OffersView from './components/OffersView';
import AdminPanel from './components/AdminPanel';
import WelcomeVoice from './components/WelcomeVoice';
import OfferPopup from './components/OfferPopup';
import { MenuItem, BakeryPhoto, Offer } from './types';
import ConfirmationModal from './components/ConfirmationModal';
import { 
  subscribeMenuItems, 
  saveMenuItem, 
  deleteMenuItem,
  subscribePhotos,
  savePhoto,
  deletePhoto,
  subscribeCategories,
  saveCategory,
  deleteCategory,
  resetToDefaults,
  migrateLocalStorageToFirestore,
  initializeDatabase,
  subscribeOffers
} from './lib/dbService';
import { Cake, Phone, MapPin, Clock, ShieldCheck, Heart, Sparkles, Mail, Instagram } from 'lucide-react';

export default function App() {
  const [currentTab, setTab] = useState<'menu' | 'photos' | 'celebration' | 'offers'>('menu');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminDefaultTab, setAdminDefaultTab] = useState<'menu' | 'offers' | 'photos' | 'settings'>('menu');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Deletion state for custom ConfirmationModal
  const [deleteConfig, setDeleteConfig] = useState<{
    isOpen: boolean;
    type: 'menuItem' | 'photo';
    id: string;
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: 'menuItem',
    id: '',
    title: '',
    message: ''
  });

  // Real-time synchronization state
  const [items, setItems] = useState<MenuItem[]>([]);
  const [photos, setPhotos] = useState<BakeryPhoto[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    initializeDatabase();
    migrateLocalStorageToFirestore();

    const unsubItems = subscribeMenuItems((newItems) => {
      setItems(newItems);
    });
    const unsubPhotos = subscribePhotos((newPhotos) => {
      setPhotos(newPhotos);
    });
    const unsubCategories = subscribeCategories((newCategories) => {
      setCategories(newCategories);
    });
    const unsubOffers = subscribeOffers((newOffers) => {
      setOffers(newOffers);
    });
    return () => {
      unsubItems();
      unsubPhotos();
      unsubCategories();
      unsubOffers();
    };
  }, []);

  // Save/Update Menu Item
  const handleSaveItem = (item: MenuItem) => {
    saveMenuItem(item);
  };

  // Delete Menu Item Trigger
  const handleDeleteItem = (id: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    setDeleteConfig({
      isOpen: true,
      type: 'menuItem',
      id: id,
      title: 'Delete Menu Item',
      message: `Are you sure you want to remove "${item.name}" from the bakery menu?`
    });
  };

  // Save/Add Gallery Photo
  const handleSavePhoto = (photo: BakeryPhoto) => {
    savePhoto(photo);
  };

  // Delete Gallery Photo Trigger
  const handleDeletePhoto = (id: string) => {
    const photo = photos.find(p => p.id === id);
    setDeleteConfig({
      isOpen: true,
      type: 'photo',
      id: id,
      title: 'Delete Photo',
      message: photo?.caption 
        ? `Are you sure you want to remove "${photo.caption}" from the gallery?`
        : 'Are you sure you want to remove this photo from the gallery?'
    });
  };

  const handleConfirmDelete = async () => {
    const { type, id } = deleteConfig;
    setDeleteConfig(prev => ({ ...prev, isOpen: false }));
    if (type === 'menuItem') {
      await deleteMenuItem(id);
      if (editingItem?.id === id) {
        setEditingItem(null);
      }
    } else if (type === 'photo') {
      await deletePhoto(id);
    }
  };

  // Add Dynamic Category
  const handleAddCategory = (newCategory: string) => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      return;
    }
    saveCategory(trimmed);
  };

  // Delete Dynamic Category
  const handleDeleteCategory = (catToDelete: string) => {
    deleteCategory(catToDelete);
  };

  // Reset all to factory defaults
  const handleResetDefaults = () => {
    resetToDefaults();
  };

  // Trigger editing from direct menu-card buttons
  const triggerEditFromCard = (item: MenuItem) => {
    setEditingItem(item);
    setAdminDefaultTab('menu');
    setIsAdminOpen(true);
  };

  const triggerAddPhotoFromCard = () => {
    setAdminDefaultTab('photos');
    setIsAdminOpen(true);
  };

  // Scroll to active content section on tab toggle
  const handleTabChange = (newTab: 'menu' | 'photos' | 'celebration' | 'offers') => {
    setTab(newTab);
    const contentElement = document.getElementById('bakery-stage');
    if (contentElement) {
      contentElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF8] text-amber-950 font-sans selection:bg-amber-200 selection:text-amber-900">
      
      {/* Header Navigation */}
      <Header 
        currentTab={currentTab} 
        setTab={handleTabChange} 
        openAdmin={() => { setAdminDefaultTab('menu'); setIsAdminOpen(true); }}
        isAdminActive={isAuthorized}
      />

      {/* Hero Header Presentation */}
      <Hero 
        onExploreMenu={() => handleTabChange('menu')}
        onExplorePhotos={() => handleTabChange('photos')}
      />

      {/* Active Stage (Menu Grid, Photo Gallery, or About Section) */}
      <main id="bakery-stage" className="flex-grow scroll-mt-20">
        {currentTab === 'menu' && (
          <MenuView 
            items={items}
            categories={categories}
            isAdminActive={isAuthorized}
            onEditItem={triggerEditFromCard}
            onDeleteItem={handleDeleteItem}
          />
        )}
        {currentTab === 'photos' && (
          <PhotosView 
            photos={photos}
            categories={categories}
            isAdminActive={isAuthorized}
            onDeletePhoto={handleDeletePhoto}
            onAddPhotoClick={triggerAddPhotoFromCard}
          />
        )}
        {currentTab === 'celebration' && (
          <CelebrationView isAdminActive={isAuthorized} />
        )}
        {currentTab === 'offers' && (
          <OffersView 
            isAdminActive={isAuthorized} 
            onOpenAdmin={() => { setAdminDefaultTab('offers'); setIsAdminOpen(true); }}
          />
        )}
      </main>

      {/* Bakery Features section */}
      <section className="bg-amber-50/40 border-y border-amber-100/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h3 className="font-serif text-2xl font-bold text-amber-950">Why Our Guests Love CakeTown</h3>
            <p className="mt-2 text-xs text-amber-800/80 uppercase tracking-widest font-semibold">Quality Ingredients, Honest Baking</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="bg-white p-8 rounded-3xl border border-amber-100/60 shadow-sm">
              <span className="text-3xl">🌾</span>
              <h4 className="font-serif font-bold text-lg mt-4 text-amber-950">Pure Organic Flour</h4>
              <p className="text-xs text-amber-800/70 mt-2 leading-relaxed">
                We source only high-protein, stone-ground flours from local mills to ensure healthy and wholesome loaves.
              </p>
            </div>
            <div className="bg-white p-8 rounded-3xl border border-amber-100/60 shadow-sm">
              <span className="text-3xl">🍓</span>
              <h4 className="font-serif font-bold text-lg mt-4 text-amber-950">Seasonal Organic Fruit</h4>
              <p className="text-xs text-amber-800/70 mt-2 leading-relaxed">
                Our fruit tarts and cake fillings showcase the absolute freshest seasonal berries picked at peak sweetness.
              </p>
            </div>
            <div className="bg-white p-8 rounded-3xl border border-amber-100/60 shadow-sm">
              <span className="text-3xl">👩‍🍳</span>
              <h4 className="font-serif font-bold text-lg mt-4 text-amber-950">Crafted From Scratch</h4>
              <p className="text-xs text-amber-800/70 mt-2 leading-relaxed">
                No pre-made mixes or artificial extenders. Our custard, caramel, and fudge are simmered right on our stoves.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Website Footer */}
      <footer className="bg-amber-950 text-amber-100 font-sans py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Col 1: About */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-white">
                <Cake className="h-4.5 w-4.5" />
              </div>
              <h4 className="font-serif text-lg font-bold text-white">CakeTown</h4>
            </div>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              Serving handcrafted moments of pure sweetness to our beloved neighborhood. Stop by to smell the flour and fresh butter.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#instagram" className="text-amber-300 hover:text-white transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#email" className="text-amber-300 hover:text-white transition-colors">
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Info */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-amber-400">Visit Us</h4>
            <ul className="space-y-2.5 text-xs text-amber-200/80">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Channapatana Extention,opposite of HP Gas Godown ,Hassan</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                <span>9900400808 / 9663962186</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <span>caketownbakery.hassan@gmail.com</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Hours */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-amber-400">Opening Hours</h4>
            <ul className="space-y-2 text-xs text-amber-200/80">
              <li className="flex justify-between border-b border-amber-900/50 pb-1">
                <span>Monday - Sunday</span>
                <span className="font-semibold text-white">7:00 AM - 9:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-amber-400">Local Love</h4>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              We host sweet cupcake baking masterclasses on weekends! Ask about our custom wedding consultation bookings.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-900 px-3 py-1.5 text-[10px] font-bold text-amber-300 border border-amber-800">
                <Sparkles className="h-3 w-3 text-amber-400" />
                <span>Est. 2026 with Love</span>
              </span>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 mt-12 pt-6 border-t border-amber-900/40 text-center text-[10px] text-amber-300/60 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <p>© {new Date().getFullYear()} CakeTown Bakery. All rights reserved.</p>
          <div className="flex items-center justify-center gap-2 text-amber-400/80 font-mono">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Secured Admin Control Enabled</span>
          </div>
        </div>
      </footer>

      {/* Sliding Admin CMS Panel (Top Right Trigger) */}
      <AdminPanel 
        isOpen={isAdminOpen}
        onClose={() => { setIsAdminOpen(false); setEditingItem(null); }}
        items={items}
        photos={photos}
        categories={categories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onSaveItem={handleSaveItem}
        onDeleteItem={handleDeleteItem}
        onSavePhoto={handleSavePhoto}
        onDeletePhoto={handleDeletePhoto}
        onResetDefaults={handleResetDefaults}
        editingItem={editingItem}
        setEditingItem={setEditingItem}
        isAuthorized={isAuthorized}
        setIsAuthorized={setIsAuthorized}
        defaultTab={adminDefaultTab}
      />

      {/* Floating AI Voice Greeting Controller */}
      <WelcomeVoice />

      {/* Sweet Checked Offer Visit Popup */}
      <OfferPopup onExploreOffers={() => handleTabChange('offers')} isAdminOpen={isAdminOpen} offers={offers} />

      {/* Reusable confirmation modal */}
      <ConfirmationModal
        isOpen={deleteConfig.isOpen}
        onClose={() => setDeleteConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmDelete}
        title={deleteConfig.title}
        message={deleteConfig.message}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
}
