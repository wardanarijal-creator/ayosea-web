import React, { createContext, useContext, useState, useEffect, PropsWithChildren } from 'react';
import { Review } from '../types';
import { useAuth } from './AuthContext';
import { api } from '../lib/api';

// Fallback Data derived from server seed
const MOCK_REVIEWS: Record<string, Review[]> = {
  // Destinations
  '1': [
      { id: 'rv1', userId: 'u1', userName: 'Budi Santoso', rating: 5, text: 'Tempatnya benar-benar bersih dan terjaga. Wajib reservasi dulu ya teman-teman karena kuota pengunjung dibatasi demi konservasi. Pemandangan bawah lautnya juara!', date: new Date().toISOString(), likes: 15 },
      { id: 'rv2', userId: 'u3', userName: 'Rina Nose', rating: 4, text: 'Akses jalannya agak menantang, tapi terbayar lunas pas sampai pantai. Airnya jernih banget!', date: new Date(Date.now() - 86400000).toISOString(), likes: 8 }
  ],
  '2': [
      { id: 'rv3', userId: 'u1', userName: 'Budi Santoso', rating: 5, text: 'Sangat edukatif. Anak-anak senang bisa ikut menanam bakau. Udaranya sejuk.', date: new Date().toISOString(), likes: 3 }
  ],
  '3': [
      { id: 'rv3a', userId: 'u2', userName: 'Siti Aminah', rating: 5, text: 'Ombaknya besar khas pantai selatan, suara deburannya menenangkan. Sangat cocok untuk camping ceria bersama keluarga.', date: new Date().toISOString(), likes: 10 },
      { id: 'rv3b', userId: 'admin', userName: 'Admin Ayosea', rating: 5, text: 'Salah satu spot sunset terbaik di Malang Selatan.', date: new Date().toISOString(), likes: 25 }
  ],
  '4': [
      { id: 'rv4a', userId: 'u3', userName: 'Rina Nose', rating: 4, text: 'Unik banget air terjunnya langsung jatuh ke pasir pantai. Hati-hati kalau main air di bawah air terjunnya ya.', date: new Date().toISOString(), likes: 6 }
  ],
  // Activities
  'a1': [
      { id: 'rva1', userId: 'u1', userName: 'Budi Santoso', rating: 5, text: 'Pengalaman yang sangat berharga. Pemandu menjelaskan fungsi mangrove dengan sangat baik.', date: new Date().toISOString(), likes: 4 }
  ],
  'a2': [
      { id: 'rva2', userId: 'u3', userName: 'Rina Nose', rating: 5, text: 'Terumbu karangnya masih sehat-sehat. Ikannya banyak. Worth it banget!', date: new Date().toISOString(), likes: 7 }
  ],
  // Rentals
  'r1': [
      { id: 'rv4', userId: 'u3', userName: 'Rina Nose', rating: 5, text: 'Tendanya bersih, tidak bau apek. Pemasangannya juga diajari sama mas-masnya. Recommended buat camping ceria.', date: new Date().toISOString(), likes: 5 }
  ],
  'r2': [
      { id: 'rvr2', userId: 'u1', userName: 'Budi Santoso', rating: 5, text: 'Kamera berfungsi normal, hasil foto jernih. Baterai awet seharian.', date: new Date().toISOString(), likes: 2 }
  ],
  // Products
  'p1': [
      { id: 'rv5', userId: 'u1', userName: 'Budi Santoso', rating: 5, text: 'Pedasnya nampol! Cuminya banyak nggak pelit. Cocok banget dimakan pakai nasi hangat.', date: new Date().toISOString(), likes: 12 }
  ],
  'p2': [
      { id: 'rvp2', userId: 'u3', userName: 'Rina Nose', rating: 4, text: 'Bahan kaosnya adem, sablonnya rapi. Ukurannya pas sesuai deskripsi.', date: new Date().toISOString(), likes: 3 }
  ]
};

const MOCK_LIKES: Record<string, number> = { 
    '1': 145, '2': 89, '3': 230, '4': 112, 
    'a1': 45, 'a2': 67,
    'r1': 24, 'r2': 18,
    'p1': 56, 'p2': 33
};

interface SocialContextType {
  reviews: Record<string, Review[]>; // Keyed by itemId
  likes: Record<string, number>; // Keyed by itemId
  userLikes: Record<string, boolean>; // Keyed by itemId
  addReview: (itemId: string, review: Omit<Review, 'id' | 'date' | 'likes'>) => void;
  toggleLike: (itemId: string) => void;
  getReviews: (itemId: string) => Review[];
  getLikeCount: (itemId: string) => number;
  hasUserLiked: (itemId: string) => boolean;
  getAverageRating: (itemId: string) => string; 
}

const SocialContext = createContext<SocialContextType | undefined>(undefined);

export const SocialProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const { currentUser } = useAuth();
  const [reviews, setReviews] = useState<Record<string, Review[]>>({});
  const [likes, setLikes] = useState<Record<string, number>>({});
  const [userLikes, setUserLikes] = useState<Record<string, boolean>>({});

  const fetchSocialData = async () => {
     try {
         // Fetch all reviews and likes via EC2 API
         const data = await api.get('/social/data'); 
         
         if (data) {
             setReviews(data.reviews || {});
             setLikes(data.likes || {});
             if (currentUser && data.userLikes) {
                 setUserLikes(data.userLikes);
             }
         }
     } catch (e) {
         console.warn("API unreachable, using fallback social data.");
         // Load Mock Data if API fails
         setReviews(MOCK_REVIEWS);
         setLikes(MOCK_LIKES);
     }
  };

  useEffect(() => {
    fetchSocialData();
  }, [currentUser]);

  const addReview = async (itemId: string, reviewData: Omit<Review, 'id' | 'date' | 'likes'>) => {
    // Optimistic Update
    const tempId = `temp-${Date.now()}`;
    const newReview: Review = {
      id: tempId,
      date: new Date().toISOString(),
      likes: 0,
      ...reviewData
    };
    
    setReviews(prev => ({
      ...prev,
      [itemId]: [newReview, ...(prev[itemId] || [])]
    }));

    try {
        await api.post(`/items/${itemId}/reviews`, {
            rating: reviewData.rating,
            text: reviewData.text,
            image: reviewData.image // Note: Real app would need to upload image first if base64
        });
        fetchSocialData(); // Refresh to get real IDs
    } catch (e) {
        console.warn("Failed to post review to server (Offline Mode)");
    }
  };

  const toggleLike = async (itemId: string) => {
    // Optimistic Update
    const isLiked = userLikes[itemId];
    setUserLikes(prev => ({ ...prev, [itemId]: !isLiked }));
    setLikes(prev => ({ ...prev, [itemId]: (prev[itemId] || 0) + (isLiked ? -1 : 1) }));

    if (!currentUser) return; // Allow optimistic toggle for guests locally, but don't call API

    try {
        if (isLiked) {
            await api.delete(`/items/${itemId}/like`);
        } else {
            await api.post(`/items/${itemId}/like`, {});
        }
    } catch (e) {
        console.warn("Like toggle failed on server (Offline Mode)");
    }
  };

  const getReviews = (itemId: string) => reviews[itemId] || [];
  
  const getLikeCount = (itemId: string) => likes[itemId] || 0;
  
  const hasUserLiked = (itemId: string) => !!userLikes[itemId];

  const getAverageRating = (itemId: string): string => {
    const itemReviews = reviews[itemId];
    if (!itemReviews || itemReviews.length === 0) return "0.0";
    const total = itemReviews.reduce((sum, r) => sum + r.rating, 0);
    const avg = total / itemReviews.length;
    return avg.toFixed(1);
  };

  return (
    <SocialContext.Provider value={{
      reviews, likes, userLikes,
      addReview, toggleLike, getReviews, getLikeCount, hasUserLiked, getAverageRating
    }}>
      {children}
    </SocialContext.Provider>
  );
};

export const useSocial = () => {
  const context = useContext(SocialContext);
  if (!context) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
};