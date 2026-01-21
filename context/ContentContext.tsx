import React, { createContext, useContext, useState, useEffect, PropsWithChildren } from 'react';
import { Destination, Activity, Rental, Product, VideoContent } from '../types';
import { api } from '../lib/api';
import { getDestinations, getActivities } from '../constants'; // Import static data for fallback

// Helper to upload image to EC2 Server
const uploadImageToServer = async (base64Image: string): Promise<string> => {
  if (!base64Image.startsWith('data:')) return base64Image; // Already a URL

  try {
    // Convert Base64 to File object
    const arr = base64Image.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    const file = new File([u8arr], `upload-${Date.now()}.jpg`, { type: mime });

    // Upload using API wrapper
    return await api.upload(file);
  } catch (err) {
    console.warn("Image upload failed (Offline Mode), using Base64 local string");
    return base64Image; // Fallback to base64 if server fails
  }
};

interface ContentContextType {
  destinations: Destination[];
  activities: Activity[];
  rentals: Rental[];
  products: Product[];
  videos: VideoContent[];
  
  addDestination: (item: Destination) => Promise<void>;
  updateDestination: (id: string, updatedItem: Partial<Destination>) => Promise<void>;
  deleteDestination: (id: string) => Promise<void>;

  addActivity: (item: Activity) => Promise<void>;
  updateActivity: (id: string, updatedItem: Partial<Activity>) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;

  addRental: (item: Rental) => Promise<void>;
  updateRental: (id: string, updatedItem: Partial<Rental>) => Promise<void>;
  deleteRental: (id: string) => Promise<void>;

  addProduct: (item: Product) => Promise<void>;
  updateProduct: (id: string, updatedItem: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  addVideo: (item: VideoContent) => Promise<void>;
  updateVideo: (id: string, updatedItem: Partial<VideoContent>) => Promise<void>;
  deleteVideo: (id: string) => Promise<void>;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [videos, setVideos] = useState<VideoContent[]>([]);

  // Function to load default static data (Fallback)
  const loadFallbackData = () => {
    // Initialize with static constants
    setDestinations(getDestinations('id'));
    setActivities(getActivities('id'));
    
    // Initialize others with mock data for preview if needed
    setRentals([
      {
        id: 'r1',
        name: 'Tenda Dome Kapasitas 4 Orang',
        category: 'Equipment',
        price: 60000,
        unit: 'per malam',
        image: 'https://picsum.photos/id/16/800/600',
        description: 'Tenda double layer anti hujan, pasak lengkap, dan alas terpal. Kondisi bersih dan wangi.',
        status: 'approved',
        authorId: 'admin',
        authorName: 'Ayosea Rental'
      }
    ]); 
    setProducts([
      {
        id: 'p1',
        name: 'Sambal Cumi Khas Malang',
        category: 'Food',
        price: 35000,
        stock: 50,
        image: 'https://picsum.photos/id/18/800/600',
        description: 'Sambal cumi pedas gurih, dimasak dengan resep tradisional nelayan Sendang Biru. Tahan 1 bulan.',
        status: 'approved',
        authorId: 'u2',
        authorName: 'Dapur Bu Siti'
      }
    ]);
    setVideos([
        {
            id: 'v1',
            title: 'Pesona Pantai Tiga Warna',
            category: 'Tourism',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            thumbnail: 'https://picsum.photos/id/20/800/600',
            description: 'Intip keindahan gradasi air laut yang memukau di pantai konservasi ini.'
        }
    ]);
  };

  const fetchData = async () => {
    try {
        const [d, a, r, p, v] = await Promise.all([
            api.get('/destinations'),
            api.get('/activities'),
            api.get('/rentals'),
            api.get('/products'),
            api.get('/videos')
        ]);

        if (Array.isArray(d)) setDestinations(d);
        if (Array.isArray(a)) setActivities(a);
        if (Array.isArray(r)) setRentals(r);
        if (Array.isArray(p)) setProducts(p);
        if (Array.isArray(v)) setVideos(v);

        if (!d || (Array.isArray(d) && d.length === 0)) {
           setDestinations(getDestinations('id'));
        }
        if (!a || (Array.isArray(a) && a.length === 0)) {
           setActivities(getActivities('id'));
        }

    } catch (e) {
        console.warn("API unreachable, loading fallback content (Offline Mode).");
        loadFallbackData();
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addDestination = async (item: Destination) => {
    try {
      const imageUrl = await uploadImageToServer(item.image);
      await api.post('/destinations', { ...item, image: imageUrl });
      fetchData();
    } catch (e) { 
        console.warn("Add failed (Offline Mode), updating local state only");
        setDestinations(prev => [...prev, item]);
    }
  };
  const updateDestination = async (id: string, item: Partial<Destination>) => {
    try {
      const updateData: any = { ...item };
      if (item.image) updateData.image = await uploadImageToServer(item.image);
      await api.put(`/destinations/${id}`, updateData);
      fetchData();
    } catch (e) { 
        console.warn("Update failed (Offline Mode), updating local state only");
        setDestinations(prev => prev.map(p => p.id === id ? { ...p, ...item } : p));
    }
  };
  const deleteDestination = async (id: string) => {
    try {
      await api.delete(`/destinations/${id}`);
      fetchData();
    } catch (e) { 
        console.warn("Delete failed (Offline Mode), updating local state only");
        setDestinations(prev => prev.filter(p => p.id !== id));
    }
  };

  const addActivity = async (item: Activity) => {
    try {
      const imageUrl = await uploadImageToServer(item.image);
      await api.post('/activities', { ...item, image: imageUrl });
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Added locally");
        setActivities(prev => [...prev, item]);
    }
  };
  const updateActivity = async (id: string, item: Partial<Activity>) => {
    try {
      const updateData: any = { ...item };
      if (item.image) updateData.image = await uploadImageToServer(item.image);
      await api.put(`/activities/${id}`, updateData);
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Updated locally");
        setActivities(prev => prev.map(a => a.id === id ? { ...a, ...item } : a));
    }
  };
  const deleteActivity = async (id: string) => {
    try {
      await api.delete(`/activities/${id}`);
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Deleted locally");
        setActivities(prev => prev.filter(a => a.id !== id));
    }
  };

  const addRental = async (item: Rental) => {
    try {
      const imageUrl = await uploadImageToServer(item.image);
      await api.post('/rentals', { ...item, image: imageUrl });
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Added locally");
        setRentals(prev => [...prev, item]);
    }
  };
  const updateRental = async (id: string, item: Partial<Rental>) => {
    try {
      const updateData: any = { ...item };
      if (item.image) updateData.image = await uploadImageToServer(item.image);
      await api.put(`/rentals/${id}`, updateData);
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Updated locally");
        setRentals(prev => prev.map(r => r.id === id ? { ...r, ...item } : r));
    }
  };
  const deleteRental = async (id: string) => {
    try {
      await api.delete(`/rentals/${id}`);
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Deleted locally");
        setRentals(prev => prev.filter(r => r.id !== id));
    }
  };

  const addProduct = async (item: Product) => {
    try {
      const imageUrl = await uploadImageToServer(item.image);
      await api.post('/products', { ...item, image: imageUrl });
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Added locally");
        setProducts(prev => [...prev, item]);
    }
  };
  const updateProduct = async (id: string, item: Partial<Product>) => {
    try {
      const updateData: any = { ...item };
      if (item.image) updateData.image = await uploadImageToServer(item.image);
      await api.put(`/products/${id}`, updateData);
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Updated locally");
        setProducts(prev => prev.map(p => p.id === id ? { ...p, ...item } : p));
    }
  };
  const deleteProduct = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      fetchData();
    } catch (e) { 
        console.warn("Offline Mode: Deleted locally");
        setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const addVideo = async (item: VideoContent) => {
     try {
       const imageUrl = await uploadImageToServer(item.thumbnail);
       await api.post('/videos', { ...item, thumbnail: imageUrl });
       fetchData();
     } catch (e) { 
        console.warn("Offline Mode: Added locally");
        setVideos(prev => [...prev, item]);
     }
  };
  const updateVideo = async (id: string, item: Partial<VideoContent>) => {
     try {
       const updateData: any = { ...item };
       if (item.thumbnail) updateData.thumbnail = await uploadImageToServer(item.thumbnail);
       await api.put(`/videos/${id}`, updateData);
       fetchData();
     } catch (e) { 
        console.warn("Offline Mode: Updated locally");
        setVideos(prev => prev.map(v => v.id === id ? { ...v, ...item } : v));
     }
  };
  const deleteVideo = async (id: string) => {
     try {
       await api.delete(`/videos/${id}`);
       fetchData();
     } catch (e) { 
        console.warn("Offline Mode: Deleted locally");
        setVideos(prev => prev.filter(v => v.id !== id));
     }
  };

  return (
    <ContentContext.Provider value={{
      destinations, activities, rentals, products, videos,
      addDestination, updateDestination, deleteDestination,
      addActivity, updateActivity, deleteActivity,
      addRental, updateRental, deleteRental,
      addProduct, updateProduct, deleteProduct,
      addVideo, updateVideo, deleteVideo
    }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};