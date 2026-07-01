import { 
  collection, 
  onSnapshot, 
  setDoc, 
  doc, 
  deleteDoc, 
  getDocs,
  writeBatch,
  getDoc
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { MenuItem, BakeryPhoto, Offer, CelebrationPhoto } from '../types';
import { DEFAULT_MENU_ITEMS, DEFAULT_PHOTOS, CATEGORIES, DEFAULT_OFFERS } from '../data';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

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

// --- MENU ITEMS ---
export const subscribeMenuItems = (callback: (items: MenuItem[]) => void) => {
  const path = 'menu_items';
  const colRef = collection(db, path);
  return onSnapshot(colRef, async (snapshot) => {
    try {
      const items: MenuItem[] = [];
      snapshot.forEach(docSnap => {
        items.push(docSnap.data() as MenuItem);
      });
      items.sort((a, b) => a.id.localeCompare(b.id));
      callback(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

export const saveMenuItem = async (item: MenuItem) => {
  const path = `menu_items/${item.id}`;
  try {
    const docRef = doc(db, 'menu_items', item.id);
    const cleanedItem = { ...item };
    Object.keys(cleanedItem).forEach(key => {
      if (cleanedItem[key as keyof MenuItem] === undefined) {
        delete cleanedItem[key as keyof MenuItem];
      }
    });
    await setDoc(docRef, cleanedItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const deleteMenuItem = async (id: string) => {
  const path = `menu_items/${id}`;
  try {
    const docRef = doc(db, 'menu_items', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};


// --- CATEGORIES ---
export const subscribeCategories = (callback: (categories: string[]) => void) => {
  const path = 'categories';
  const colRef = collection(db, path);
  return onSnapshot(colRef, async (snapshot) => {
    try {
      const seen = new Set<string>();
      const uniqueCats: string[] = [];
      snapshot.forEach(docSnap => {
        if (docSnap.id === 'init_status') return;
        const name = docSnap.data().name;
        if (typeof name === 'string' && name.trim()) {
          const trimmed = name.trim();
          const lower = trimmed.toLowerCase();
          if (!seen.has(lower)) {
            seen.add(lower);
            uniqueCats.push(trimmed);
          }
        }
      });
      uniqueCats.sort((a, b) => a.localeCompare(b));
      callback(uniqueCats);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

export const saveCategory = async (category: string) => {
  const id = `cat-${Date.now()}`;
  const path = `categories/${id}`;
  try {
    const docRef = doc(db, 'categories', id);
    await setDoc(docRef, { name: category });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const deleteCategory = async (category: string) => {
  const path = 'categories';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    const deletePromises: Promise<void>[] = [];
    const catLower = category.trim().toLowerCase();
    
    // 1. Delete category documents
    snapshot.forEach((docSnap) => {
      if (docSnap.id !== 'init_status') {
        const name = docSnap.data().name;
        if (typeof name === 'string' && name.trim().toLowerCase() === catLower) {
          deletePromises.push(deleteDoc(doc(db, path, docSnap.id)));
        }
      }
    });

    // 2. Cascade delete all menu items under this category
    const menuItemsCol = collection(db, 'menu_items');
    const menuItemsSnap = await getDocs(menuItemsCol);
    menuItemsSnap.forEach((docSnap) => {
      const item = docSnap.data();
      if (item.category && item.category.trim().toLowerCase() === catLower) {
        deletePromises.push(deleteDoc(doc(db, 'menu_items', docSnap.id)));
      }
    });

    // 3. Cascade delete all gallery photos under this category
    const photosCol = collection(db, 'photos');
    const photosSnap = await getDocs(photosCol);
    photosSnap.forEach((docSnap) => {
      const photo = docSnap.data();
      if (photo.category && photo.category.trim().toLowerCase() === catLower) {
        deletePromises.push(deleteDoc(doc(db, 'photos', docSnap.id)));
      }
    });

    await Promise.all(deletePromises);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};


// --- GALLERY PHOTOS ---
export const subscribePhotos = (callback: (photos: BakeryPhoto[]) => void) => {
  const path = 'photos';
  const colRef = collection(db, path);
  return onSnapshot(colRef, async (snapshot) => {
    try {
      const photos: BakeryPhoto[] = [];
      snapshot.forEach(docSnap => {
        photos.push(docSnap.data() as BakeryPhoto);
      });
      photos.sort((a, b) => a.id.localeCompare(b.id));
      callback(photos);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

export const savePhoto = async (photo: BakeryPhoto) => {
  const path = `photos/${photo.id}`;
  try {
    const docRef = doc(db, 'photos', photo.id);
    const cleanedPhoto = { ...photo };
    Object.keys(cleanedPhoto).forEach(key => {
      if (cleanedPhoto[key as keyof BakeryPhoto] === undefined) {
        delete cleanedPhoto[key as keyof BakeryPhoto];
      }
    });
    await setDoc(docRef, cleanedPhoto);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const deletePhoto = async (id: string) => {
  const path = `photos/${id}`;
  try {
    const docRef = doc(db, 'photos', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};


// --- OFFERS ---
export const subscribeOffers = (callback: (offers: Offer[]) => void) => {
  const path = 'offers';
  const colRef = collection(db, path);
  return onSnapshot(colRef, async (snapshot) => {
    try {
      const offers: Offer[] = [];
      snapshot.forEach(docSnap => {
        offers.push(docSnap.data() as Offer);
      });
      offers.sort((a, b) => a.id.localeCompare(b.id));
      callback(offers);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

export const saveOffer = async (offer: Offer) => {
  const path = `offers/${offer.id}`;
  try {
    const docRef = doc(db, 'offers', offer.id);
    const cleanedOffer = { ...offer };
    Object.keys(cleanedOffer).forEach(key => {
      if (cleanedOffer[key as keyof Offer] === undefined) {
        delete cleanedOffer[key as keyof Offer];
      }
    });
    await setDoc(docRef, cleanedOffer);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const deleteOffer = async (id: string) => {
  const path = `offers/${id}`;
  try {
    const docRef = doc(db, 'offers', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};


// --- CELEBRATION PHOTOS ---
export const subscribeCelebrationPhotos = (callback: (photos: CelebrationPhoto[]) => void) => {
  const path = 'celebration_photos';
  const colRef = collection(db, path);
  return onSnapshot(colRef, async (snapshot) => {
    try {
      const photos: CelebrationPhoto[] = [];
      snapshot.forEach(docSnap => {
        photos.push(docSnap.data() as CelebrationPhoto);
      });
      photos.sort((a, b) => b.date.localeCompare(a.date));
      callback(photos);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

export const saveCelebrationPhoto = async (photo: CelebrationPhoto) => {
  const path = `celebration_photos/${photo.id}`;
  try {
    const docRef = doc(db, 'celebration_photos', photo.id);
    const cleanedPhoto = { ...photo };
    Object.keys(cleanedPhoto).forEach(key => {
      if (cleanedPhoto[key as keyof CelebrationPhoto] === undefined) {
        delete cleanedPhoto[key as keyof CelebrationPhoto];
      }
    });
    await setDoc(docRef, cleanedPhoto);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const deleteCelebrationPhoto = async (id: string) => {
  const path = `celebration_photos/${id}`;
  try {
    const docRef = doc(db, 'celebration_photos', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// --- RESET SYSTEM ---
export const resetToDefaults = async () => {
  try {
    const LOCAL_INIT_KEY = 'caketown_db_initialized_v2';
    localStorage.setItem(LOCAL_INIT_KEY, 'true');
    
    const batch = writeBatch(db);

    const clearCollection = async (colName: string) => {
      const colRef = collection(db, colName);
      const snap = await getDocs(colRef);
      snap.forEach(d => {
        batch.delete(doc(db, colName, d.id));
      });
    };

    await clearCollection('menu_items');
    await clearCollection('categories');
    await clearCollection('photos');
    await clearCollection('offers');
    await clearCollection('celebration_photos');

    DEFAULT_MENU_ITEMS.forEach(item => {
      batch.set(doc(db, 'menu_items', item.id), item);
    });

    CATEGORIES.forEach((cat, index) => {
      batch.set(doc(db, 'categories', `cat-${index}`), { name: cat });
    });

    // Re-add initialization status document
    batch.set(doc(db, 'categories', 'init_status'), { name: 'SYSTEM_INITIALIZED' });

    DEFAULT_PHOTOS.forEach(photo => {
      batch.set(doc(db, 'photos', photo.id), photo);
    });

    DEFAULT_OFFERS.forEach(offer => {
      batch.set(doc(db, 'offers', offer.id), offer);
    });

    DEFAULT_CELEBRATION_PHOTOS.forEach(photo => {
      batch.set(doc(db, 'celebration_photos', photo.id), photo);
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'all');
  }
};

// --- INITIALIZE DATABASE ON BOOT ---
export const initializeDatabase = async () => {
  const LOCAL_INIT_KEY = 'caketown_db_initialized_v2';

  // If we already initialized locally on this browser, NEVER automatic-populate with defaults on boot.
  if (localStorage.getItem(LOCAL_INIT_KEY) === 'true') {
    console.log('Database already initialized (local flag checked). Skipping default population.');
    return;
  }

  const initDocRef = doc(db, 'categories', 'init_status');
  try {
    const initSnap = await getDoc(initDocRef);
    const menuItemsSnap = await getDocs(collection(db, 'menu_items'));
    
    // Check if init_status document exists OR the menu_items collection is already populated.
    if (initSnap.exists() || !menuItemsSnap.empty) {
      if (!initSnap.exists()) {
        await setDoc(initDocRef, { name: 'SYSTEM_INITIALIZED' });
      }
      localStorage.setItem(LOCAL_INIT_KEY, 'true');

      // For existing databases, disable popupOnVisit on all default offers so they don't pop up by default
      const defaultIds = ['off-1', 'off-2', 'off-3'];
      for (const id of defaultIds) {
        const offerRef = doc(db, 'offers', id);
        const offerSnap = await getDoc(offerRef);
        if (offerSnap.exists()) {
          const data = offerSnap.data();
          if (data.popupOnVisit === true || data.popupOnVisit === 'true') {
            await setDoc(offerRef, { popupOnVisit: false }, { merge: true });
            console.log(`Successfully disabled existing default offer ${id} popup on visit.`);
          }
        }
      }
    } else {
      // First, write the init status to categories to ensure we don't double init
      await setDoc(initDocRef, { name: 'SYSTEM_INITIALIZED' });
      localStorage.setItem(LOCAL_INIT_KEY, 'true');

      const batch = writeBatch(db);

      DEFAULT_MENU_ITEMS.forEach(item => {
        batch.set(doc(db, 'menu_items', item.id), item);
      });

      CATEGORIES.forEach((cat, index) => {
        batch.set(doc(db, 'categories', `cat-${index}`), { name: cat });
      });

      DEFAULT_PHOTOS.forEach(photo => {
        batch.set(doc(db, 'photos', photo.id), photo);
      });

      DEFAULT_OFFERS.forEach(offer => {
        batch.set(doc(db, 'offers', offer.id), offer);
      });

      DEFAULT_CELEBRATION_PHOTOS.forEach(photo => {
        batch.set(doc(db, 'celebration_photos', photo.id), photo);
      });

      await batch.commit();
      console.log('Database successfully initialized with default data.');
    }
    
    // Automatically scan and clean up any orphaned items or photos from deleted categories
    await cleanOrphanedItemsAndPhotos();
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

export const cleanOrphanedItemsAndPhotos = async () => {
  try {
    const categoriesCol = collection(db, 'categories');
    const categoriesSnap = await getDocs(categoriesCol);
    const existingCategories = new Set<string>();
    
    categoriesSnap.forEach(docSnap => {
      if (docSnap.id === 'init_status') return;
      const name = docSnap.data().name;
      if (typeof name === 'string' && name.trim()) {
        existingCategories.add(name.trim().toLowerCase());
      }
    });

    const deletePromises: Promise<void>[] = [];

    // Clean up menu items with non-existent categories
    const menuItemsCol = collection(db, 'menu_items');
    const menuItemsSnap = await getDocs(menuItemsCol);
    menuItemsSnap.forEach(docSnap => {
      const item = docSnap.data();
      if (item.category && !existingCategories.has(item.category.trim().toLowerCase())) {
        console.log(`Cleaning up orphaned menu item: ${item.name} from deleted category ${item.category}`);
        deletePromises.push(deleteDoc(doc(db, 'menu_items', docSnap.id)));
      }
    });

    // Clean up photos with non-existent categories
    const photosCol = collection(db, 'photos');
    const photosSnap = await getDocs(photosCol);
    photosSnap.forEach(docSnap => {
      const photo = docSnap.data();
      if (photo.category && !existingCategories.has(photo.category.trim().toLowerCase())) {
        console.log(`Cleaning up orphaned photo: ${photo.id} from deleted category ${photo.category}`);
        deletePromises.push(deleteDoc(doc(db, 'photos', docSnap.id)));
      }
    });

    if (deletePromises.length > 0) {
      await Promise.all(deletePromises);
      console.log(`Successfully deleted ${deletePromises.length} orphaned items/photos.`);
    }
  } catch (error) {
    console.error('Error cleaning up orphaned items:', error);
  }
};

// --- MIGRATE LOCAL STORAGE TO FIRESTORE ---
export const migrateLocalStorageToFirestore = async () => {
  const migratedKey = 'caketown_firestore_migrated_v1';
  if (localStorage.getItem(migratedKey) === 'true') {
    return; // Already migrated
  }

  try {
    // Check if system is initialized or has existing customized data on Firestore
    const initSnap = await getDoc(doc(db, 'categories', 'init_status'));
    const menuItemsSnap = await getDocs(collection(db, 'menu_items'));
    const photosSnap = await getDocs(collection(db, 'photos'));
    const categoriesSnap = await getDocs(collection(db, 'categories'));
    const offersSnap = await getDocs(collection(db, 'offers'));

    let hasCustomCategories = false;
    categoriesSnap.forEach(docSnap => {
      if (docSnap.id !== 'init_status') {
        hasCustomCategories = true;
      }
    });

    if (initSnap.exists() || !menuItemsSnap.empty || !photosSnap.empty || hasCustomCategories || !offersSnap.empty) {
      // Already initialized or has customized items in Firestore. Skip local migration completely to avoid overwriting or reviving deleted things.
      localStorage.setItem(migratedKey, 'true');
      localStorage.removeItem('caketown_menu_v2');
      localStorage.removeItem('caketown_photos_v2');
      localStorage.removeItem('caketown_categories_v2');
      localStorage.removeItem('caketown_celebration_photos');
      localStorage.removeItem('caketown_offers');
      return;
    }

    const batch = writeBatch(db);
    let hasChanges = false;

    // 1. Menu Items
    const defaultMenuItemIds = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const localMenu = localStorage.getItem('caketown_menu_v2');
    if (localMenu) {
      const parsedMenu: MenuItem[] = JSON.parse(localMenu);
      if (Array.isArray(parsedMenu) && parsedMenu.length > 0) {
        parsedMenu.forEach(item => {
          if (item && item.id && !defaultMenuItemIds.includes(item.id)) {
            batch.set(doc(db, 'menu_items', item.id), item);
            hasChanges = true;
          }
        });
      }
    }

    // 2. Photos
    const defaultPhotoIds = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
    const localPhotos = localStorage.getItem('caketown_photos_v2');
    if (localPhotos) {
      const parsedPhotos: BakeryPhoto[] = JSON.parse(localPhotos);
      if (Array.isArray(parsedPhotos) && parsedPhotos.length > 0) {
        parsedPhotos.forEach(photo => {
          if (photo && photo.id && !defaultPhotoIds.includes(photo.id)) {
            batch.set(doc(db, 'photos', photo.id), photo);
            hasChanges = true;
          }
        });
      }
    }

    // 3. Categories
    const defaultCategories = ['cakes', 'cupcakes', 'pastries', 'breads', 'cookies'];
    const localCats = localStorage.getItem('caketown_categories_v2');
    if (localCats) {
      const parsedCats: string[] = JSON.parse(localCats);
      if (Array.isArray(parsedCats) && parsedCats.length > 0) {
        parsedCats.forEach((cat, index) => {
          if (typeof cat === 'string' && cat.trim()) {
            const trimmed = cat.trim();
            if (!defaultCategories.includes(trimmed.toLowerCase())) {
              batch.set(doc(db, 'categories', `cat-local-${index}`), { name: trimmed });
              hasChanges = true;
            }
          }
        });
      }
    }

    // 4. Celebration Photos
    const defaultCelebrationPhotoIds = ['cel-1', 'cel-2', 'cel-3'];
    const localCel = localStorage.getItem('caketown_celebration_photos');
    if (localCel) {
      const parsedCel: CelebrationPhoto[] = JSON.parse(localCel);
      if (Array.isArray(parsedCel) && parsedCel.length > 0) {
        parsedCel.forEach(photo => {
          if (photo && photo.id && !defaultCelebrationPhotoIds.includes(photo.id)) {
            batch.set(doc(db, 'celebration_photos', photo.id), photo);
            hasChanges = true;
          }
        });
      }
    }

    // 5. Offers
    const defaultOfferIds = ['off-1', 'off-2', 'off-3'];
    const localOffers = localStorage.getItem('caketown_offers');
    if (localOffers) {
      const parsedOffers: Offer[] = JSON.parse(localOffers);
      if (Array.isArray(parsedOffers) && parsedOffers.length > 0) {
        parsedOffers.forEach(offer => {
          if (offer && offer.id && !defaultOfferIds.includes(offer.id)) {
            // Force popupOnVisit to false on all migrated offers so they do not pop up by default
            offer.popupOnVisit = false;
            batch.set(doc(db, 'offers', offer.id), offer);
            hasChanges = true;
          }
        });
      }
    }

    if (hasChanges) {
      await batch.commit();
      console.log('Successfully migrated custom localStorage items to Firestore.');
    }
    
    // Clear migrated items from localStorage to prevent re-migration or conflict
    localStorage.removeItem('caketown_menu_v2');
    localStorage.removeItem('caketown_photos_v2');
    localStorage.removeItem('caketown_categories_v2');
    localStorage.removeItem('caketown_celebration_photos');
    localStorage.removeItem('caketown_offers');

    // Mark as migrated to prevent repeating
    localStorage.setItem(migratedKey, 'true');
  } catch (err) {
    console.error('Error migrating localStorage to Firestore:', err);
  }
};
