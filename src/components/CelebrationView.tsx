/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, PlusCircle, Trash2, Calendar, Image as ImageIcon, 
  Upload, X, Check, Heart, Camera, Info
} from 'lucide-react';
import { CelebrationPhoto } from '../types';
import { 
  subscribeCelebrationPhotos, 
  saveCelebrationPhoto, 
  deleteCelebrationPhoto 
} from '../lib/dbService';

// Beautiful high-quality default celebration images
const DEFAULT_CELEBRATION_PHOTOS: CelebrationPhoto[] = [
  {
    id: 'cel-1',
    url: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&q=80&w=800',
    title: 'Aditi’s Elegant 1st Birthday',
    caption: 'A pastel pink floral double-tiered strawberry dream cake for a magical first milestone.',
    date: '2026-06-15'
  },
  {
    id: 'cel-2',
    url: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&q=80&w=800',
    title: 'Rahul & Priya’s Anniversary',
    caption: 'Classic red velvet dessert table adorned with fairy lights and custom macarons.',
    date: '2026-05-24'
  },
  {
    id: 'cel-3',
    url: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&q=80&w=800',
    title: 'Nikhil’s Graduation Blast',
    caption: 'Decadent chocolate fudge cake styled as a graduation cap with golden sprinkles.',
    date: '2026-06-02'
  }
];

// Presets for quick adding
const PRESET_IMAGE_TEMPLATES = [
  {
    url: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&q=80&w=600',
    name: 'Gift Box Birthday Cake'
  },
  {
    url: 'https://images.unsplash.com/photo-1562266567-247b17352347?auto=format&fit=crop&q=80&w=600',
    name: 'Gourmet Chocolate Curls'
  },
  {
    url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=600',
    name: 'Fruit Berry Tart Dessert'
  },
  {
    url: 'https://images.unsplash.com/photo-1558961309-dbdf07c6f064?auto=format&fit=crop&q=80&w=600',
    name: 'Floral Wedding Tier'
  }
];

export default function CelebrationView({ isAdminActive = false }: { isAdminActive?: boolean }) {
  const [photos, setPhotos] = useState<CelebrationPhoto[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load photos from Firestore on mount
  useEffect(() => {
    const unsubscribe = subscribeCelebrationPhotos((firestorePhotos) => {
      setPhotos(firestorePhotos);
    });
    return unsubscribe;
  }, []);

  // Handle local image file upload (Base64)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewDataUrl(reader.result as string);
        setImageUrl(''); // Clear the URL input to prioritize file upload
      };
      reader.readAsDataURL(file);
    }
  };

  // Quick select preset
  const selectPreset = (url: string) => {
    setImageUrl(url);
    setPreviewDataUrl(null); // Clear file upload to prioritize preset
  };

  // Submit new photo
  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalUrl = previewDataUrl || imageUrl || 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&q=80&w=800';
    const finalTitle = title.trim() || 'Wonderful Celebration';
    const finalCaption = caption.trim() || 'A beautiful cake designed for a memorable milestone.';
    const finalDate = date || new Date().toISOString().split('T')[0];

    const newPhoto: CelebrationPhoto = {
      id: 'cel-user-' + Math.random().toString(36).substring(2, 9),
      url: finalUrl,
      title: finalTitle,
      caption: finalCaption,
      date: finalDate,
      isUserAdded: true
    };

    await saveCelebrationPhoto(newPhoto);

    // Reset Form
    setTitle('');
    setCaption('');
    setDate('');
    setImageUrl('');
    setPreviewDataUrl(null);
    setIsAdding(false);
  };

  // Remove photo
  const handleRemovePhoto = async (id: string) => {
    await deleteCelebrationPhoto(id);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 border-b border-amber-100 pb-6 mb-8">
        <div>
          <h2 className="font-serif text-3xl font-bold text-amber-950 sm:text-4xl">Celebration Memories</h2>
          <p className="mt-1.5 text-sm text-amber-800/80">
            Share and cherish pictures of CakeTown custom cakes shining at your birthday, anniversary, and party celebrations!
          </p>
        </div>
        {isAdminActive && (
          <div className="flex flex-wrap gap-3">
            <button
              id="add-celebration-photo-btn"
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-2 rounded-full bg-amber-500 hover:bg-amber-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-amber-500/10 transition-all cursor-pointer"
            >
              {isAdding ? <X className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
              <span>{isAdding ? 'Close Form' : 'Share Celebration Photo'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Add Photo Form Section */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-8"
          >
            <div className="bg-amber-50/40 rounded-3xl border border-amber-100 p-6 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-amber-950 mb-4 flex items-center gap-2">
                <Camera className="h-5 w-5 text-amber-600" />
                <span>Share Your Celebration Photo</span>
              </h3>

              <form onSubmit={handleAddPhoto} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Photo upload / selection (Column 5) */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider">
                      Upload Image or Choose Preset
                    </label>
                    
                    {/* Simulated/Real File Drop Area */}
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="h-48 border-2 border-dashed border-amber-200 hover:border-amber-400 bg-white rounded-2xl flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all relative overflow-hidden group"
                    >
                      {previewDataUrl ? (
                        <div className="absolute inset-0">
                          <img 
                            src={previewDataUrl} 
                            alt="Upload preview" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white text-xs font-bold">Change Photo</span>
                          </div>
                        </div>
                      ) : imageUrl ? (
                        <div className="absolute inset-0">
                          <img 
                            src={imageUrl} 
                            alt="URL preview" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white text-xs font-bold">Change Photo</span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2 text-amber-800">
                          <Upload className="h-10 w-10 mx-auto text-amber-400" />
                          <p className="text-xs font-semibold">Click to upload your party cake photo</p>
                          <p className="text-[10px] text-amber-600/70">PNG, JPG or WebP images</p>
                        </div>
                      )}
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>

                  {/* Preset Selector */}
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-amber-800 uppercase tracking-widest">Or select one of our premium templates:</span>
                    <div className="grid grid-cols-4 gap-2">
                      {PRESET_IMAGE_TEMPLATES.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          title={preset.name}
                          onClick={() => selectPreset(preset.url)}
                          className={`h-12 rounded-lg overflow-hidden border-2 transition-all relative ${
                            imageUrl === preset.url ? 'border-amber-500 scale-105 shadow-sm' : 'border-amber-100 hover:border-amber-300'
                          }`}
                        >
                          <img 
                            src={preset.url} 
                            alt={preset.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          {imageUrl === preset.url && (
                            <div className="absolute inset-0 bg-amber-500/10 flex items-center justify-center">
                              <Check className="h-4 w-4 text-amber-700 bg-white rounded-full p-0.5" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual Image URL Input as fallback */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-amber-900 uppercase">Image Web URL (Fallback)</label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setPreviewDataUrl(null); // Clear base64 upload to use manual URL
                      }}
                      placeholder="https://example.com/my-cake.jpg"
                      className="w-full rounded-xl border border-amber-100 bg-white px-3 py-2 text-xs text-amber-950 focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Details (Column 7) */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">Celebration Title</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Advika's 10th Birthday party cake!"
                      className="w-full rounded-xl border border-amber-200 bg-white p-3 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">Share the Sweet Memory</label>
                    <textarea
                      required
                      rows={3}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Tell us what kind of custom flavors or decorations you enjoyed, how guests loved it, and the special moments..."
                      className="w-full rounded-xl border border-amber-200 bg-white p-3 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">Celebration Date</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full rounded-xl border border-amber-200 bg-white p-3 text-xs text-amber-950 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAdding(false)}
                      className="px-5 py-2.5 rounded-full border border-amber-200 text-xs font-bold text-amber-900 hover:bg-amber-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-amber-500 hover:bg-amber-600 text-xs font-bold text-white uppercase tracking-wider shadow-md shadow-amber-500/15 cursor-pointer"
                    >
                      Post to Gallery
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Celebration Grid View */}
      {photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-amber-50/10 rounded-3xl border-2 border-dashed border-amber-100 p-8">
          <ImageIcon className="h-12 w-12 text-amber-300 mb-3" />
          <h3 className="font-serif text-lg font-bold text-amber-950">No celebration photos yet</h3>
          <p className="mt-1.5 text-xs text-amber-800/70 max-w-sm leading-relaxed">
            {isAdminActive 
              ? 'Be the first to share a stunning custom cake photograph! Click "Share Celebration Photo" above to submit.'
              : 'Our celebration memories are currently being curated by the bakery admin.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          <AnimatePresence mode="popLayout">
            {photos.map((photo) => (
              <motion.div
                key={photo.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="group relative flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-amber-100 bg-white hover:border-amber-300 hover:shadow-xl hover:shadow-amber-950/[0.02] transition-all"
              >
                {/* Image Section */}
                <div className="relative aspect-4/3 overflow-hidden bg-amber-50/40">
                  <img
                    src={photo.url}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-all duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  {/* Subtle Date Badge */}
                  <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10 flex items-center gap-0.5 sm:gap-1 rounded-full bg-black/50 backdrop-blur-md px-2 py-0.5 sm:px-3 sm:py-1 text-[8px] sm:text-[10px] font-semibold text-white">
                    <Calendar className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                    <span>
                      {new Date(photo.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>

                  {/* Remove Overlay Button for photo */}
                  {isAdminActive && (
                    <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-20 flex items-center gap-1.5 sm:gap-2">
                      <button
                        onClick={() => handleRemovePhoto(photo.id)}
                        className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-950/20 opacity-90 hover:opacity-100 transition-all transform hover:scale-110 active:scale-95 cursor-pointer"
                        title="Remove this photo from celebration memories"
                      >
                        <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Content Section */}
                <div className="flex flex-1 flex-col p-3.5 sm:p-5">
                  <div className="flex-1 space-y-1 sm:space-y-1.5">
                    <h4 className="font-serif text-sm sm:text-base font-bold text-amber-950 leading-snug line-clamp-1">
                      {photo.title}
                    </h4>
                    <p className="text-[10px] sm:text-xs text-amber-900/75 leading-relaxed line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem]">
                      {photo.caption}
                    </p>
                  </div>
                  <div className="mt-3 sm:mt-4 flex items-center justify-between border-t border-amber-50 pt-2.5 sm:pt-3">
                    <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[8px] sm:text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full uppercase tracking-wider">
                      <Heart className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-amber-500 text-amber-500" />
                      <span className="hidden xs:inline">Happy Memory</span>
                      <span className="inline xs:hidden">Guest</span>
                    </span>
                    <span className="text-[8px] sm:text-[10px] font-mono text-amber-600/60">
                      #{photo.id.replace('cel-', '').substring(0, 4)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Helpful Hint banner */}
      <div className="mt-12 bg-amber-50 rounded-2xl border border-amber-100 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 leading-relaxed">
          <p className="font-bold mb-0.5">Custom Cake Celebration Memories</p>
          <p className="opacity-80">
            {isAdminActive
              ? 'As an administrator, you can add new celebration photos directly here or remove any existing entries. These photos persist in the database.'
              : 'Cherish these memories of our custom cakes at guest parties! To get your celebration cake photo featured here, share it with us when ordering.'
            }{' '}
            To order a custom cake for your own event, please contact the bakery at <strong className="text-amber-900 font-bold">9900400808 / 9663962186</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}
