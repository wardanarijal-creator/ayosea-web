import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Star, Share2, Heart, Clock, Box, ShieldCheck, Map as MapIcon, Phone, X, CheckCircle, ArrowRight, ShoppingBag, ThumbsUp } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useAppSettings } from '../context/AppSettingsContext';
import { useTransaction } from '../context/TransactionContext';
import { useSocial } from '../context/SocialContext';
import { ReviewSection } from '../components/ReviewSection';

interface DetailViewProps {
  type: 'destination' | 'activity' | 'rental' | 'product';
}

export const DetailView: React.FC<DetailViewProps> = ({ type }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { destinations, activities, rentals, products } = useContent();
  const { config } = useAppSettings();
  const { addToCart } = useTransaction();
  const { getLikeCount, hasUserLiked, toggleLike, getAverageRating, getReviews } = useSocial();

  // Local UI state
  const [showLightbox, setShowLightbox] = useState(false);
  const [showToast, setShowToast] = useState<{show: boolean, msg: string}>({show: false, msg: ''});

  // 1. Find the raw item
  const rawItem = useMemo(() => {
    switch (type) {
      case 'destination': return destinations.find(d => d.id === id);
      case 'activity': return activities.find(a => a.id === id);
      case 'rental': return rentals.find(r => r.id === id);
      case 'product': return products.find(p => p.id === id);
      default: return null;
    }
  }, [type, id, destinations, activities, rentals, products]);

  // 2. Normalize Data to fix Title/Category bugs
  const item = useMemo(() => {
    if (!rawItem) return null;
    const anyItem = rawItem as any;
    
    // Determine the correct display category
    let displayCategory = type.toUpperCase();
    if (type === 'destination' || type === 'activity') displayCategory = anyItem.type;
    if (type === 'rental' || type === 'product') displayCategory = anyItem.category;

    return {
        ...anyItem,
        // Standardize Title (Destination/Product use 'name', Activity uses 'title')
        displayTitle: anyItem.name || anyItem.title, 
        // Standardize Image
        displayImage: anyItem.image || anyItem.thumbnail,
        // Fix Category Label Bug
        displayCategory: displayCategory,
        // Ensure ID exists
        id: anyItem.id
    };
  }, [rawItem, type]);

  // 3. Update Browser Title (Judul Halaman)
  useEffect(() => {
    if (item) {
        document.title = `${item.displayTitle} | AYOSEA`;
    } else {
        document.title = 'Item Not Found | AYOSEA';
    }
    // Cleanup
    return () => {
        document.title = 'AYOSEA | South Malang Eco-Tourism';
    };
  }, [item]);

  if (!item || !id) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Item Tidak Ditemukan</h2>
        <p className="text-gray-500 mb-6">Item yang Anda cari mungkin telah dihapus atau URL salah.</p>
        <button onClick={() => navigate(-1)} className="px-6 py-2 bg-ocean-600 text-white rounded-xl font-bold">
          Kembali
        </button>
      </div>
    );
  }

  // Social Data
  const likes = getLikeCount(id);
  const isLiked = hasUserLiked(id);
  const averageRating = getAverageRating(id);
  const reviewCount = getReviews(id).length;
  
  // Use static rating if no reviews yet, otherwise use dynamic
  const displayRating = reviewCount > 0 ? averageRating : (('rating' in item) ? (item as any).rating : 0);

  const triggerToast = (msg: string) => {
    setShowToast({show: true, msg});
    setTimeout(() => setShowToast({show: false, msg: ''}), 3000);
  };

  const handleLike = () => {
    toggleLike(id);
    triggerToast(!isLiked ? 'Ditambahkan ke Favorit!' : 'Dihapus dari Favorit');
  };

  const handleAction = () => {
    if (type === 'product' || type === 'rental') {
        addToCart({
            itemId: item.id,
            name: item.displayTitle,
            price: item.price,
            image: item.displayImage,
            type: type,
            sellerId: item.authorId
        });
        triggerToast('Ditambahkan ke Keranjang');
    } else {
        // WhatsApp Booking for Service
        const message = `Halo AYOSEA, saya tertarik dengan ${type === 'destination' ? 'info wisata' : 'pemesanan'}: *${item.displayTitle}*. Mohon infonya.`;
        const number = config.whatsappNumber.replace(/\D/g, '');
        window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  const renderPrice = () => {
    if (item.price !== undefined) {
      return (
        <div className="flex flex-col animate-fade-in" style={{animationDelay: '0.2s'}}>
          <span className="text-sm text-gray-500">Harga mulai</span>
          <span className="text-2xl font-black text-ocean-700">Rp {item.price.toLocaleString('id-ID')}</span>
          {item.unit && <span className="text-xs text-gray-400">/{item.unit}</span>}
        </div>
      );
    }
    return null;
  };

  const renderMeta = () => {
    const metas = [];
    
    // Dynamic Rating Meta
    if (displayRating > 0 || reviewCount > 0) {
        metas.push({ icon: Star, label: `${displayRating} (${reviewCount} Ulasan)`, color: 'text-yellow-500' });
    } else {
        metas.push({ icon: Star, label: `Belum ada ulasan`, color: 'text-gray-400' });
    }

    metas.push({ icon: ThumbsUp, label: `${likes} Suka`, color: 'text-ocean-500' });
    if (item.location) metas.push({ icon: MapPin, label: item.location, color: 'text-red-500' });
    if (item.duration) metas.push({ icon: Clock, label: item.duration, color: 'text-blue-500' });
    if (item.stock) metas.push({ icon: Box, label: `Stok: ${item.stock}`, color: 'text-purple-500' });
    if (item.displayCategory && type !== 'rental') metas.push({ icon: ShieldCheck, label: item.displayCategory, color: 'text-green-500' });

    return (
      <div className="flex flex-wrap gap-4 mb-6 reveal active">
        {metas.map((m, idx) => (
          <div key={idx} className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors cursor-default">
            <m.icon size={16} className={m.color} />
            <span className="text-sm font-medium text-gray-700">{m.label}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      
      {/* Toast Notification */}
      <div className={`fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 transition-all duration-300 pointer-events-none ${showToast.show ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
        <CheckCircle size={18} className="text-green-400" />
        <span className="font-bold text-sm">{showToast.msg}</span>
      </div>

      {/* Lightbox Modal */}
      {showLightbox && (
        <div 
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 lightbox-enter"
          onClick={() => setShowLightbox(false)}
        >
          <button className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors">
            <X size={32} />
          </button>
          <img 
            src={item.displayImage} 
            alt={item.displayTitle} 
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl scale-95 animate-[pop_0.3s_ease-out_forwards]"
            onClick={(e) => e.stopPropagation()} 
          />
        </div>
      )}

      {/* Hero Header Container */}
      <div className="relative w-full">
        
        {/* Image Area with Overflow Hidden for Zoom Effect */}
        <div className="relative h-[50vh] w-full group overflow-hidden">
            <img 
              src={item.displayImage} 
              alt={item.displayTitle} 
              className="w-full h-full object-cover zoom-img hover:scale-105 cursor-pointer"
              onClick={() => setShowLightbox(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 pointer-events-none"></div>
            
            {/* Click Hint */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
               <span className="bg-black/50 text-white px-4 py-2 rounded-full text-sm font-bold backdrop-blur-md">Klik untuk memperbesar</span>
            </div>

            {/* Top Nav (Inside Image Area) */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
              <button onClick={() => navigate(-1)} className="p-2 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 transition-colors">
                <ArrowLeft size={24} />
              </button>
              <div className="flex gap-2">
                <button 
                  className="p-2 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 transition-colors"
                  onClick={() => triggerToast('Link disalin ke clipboard!')}
                >
                  <Share2 size={24} />
                </button>
                <button 
                  className={`p-2 backdrop-blur-md rounded-full transition-all duration-300 ${isLiked ? 'bg-white text-red-500 shadow-lg scale-110' : 'bg-white/20 text-white hover:bg-white/30'}`}
                  onClick={handleLike}
                >
                  <Heart size={24} fill={isLiked ? "currentColor" : "none"} className={isLiked ? "animate-pop" : ""} />
                </button>
              </div>
            </div>
        </div>

        {/* Floating Title Card - Moved OUTSIDE the overflow-hidden div */}
        <div className="absolute top-[50vh] left-4 right-4 -translate-y-1/2 z-20 max-w-4xl mx-auto pointer-events-none">
          {/* Add pointer-events-auto to the card itself so buttons work, but wrapper passes clicks through if outside */}
          <div className="bg-white rounded-[2rem] p-6 shadow-xl border border-gray-100 pointer-events-auto reveal active">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                   <div className="bg-ocean-100 text-ocean-700 px-3 py-1 rounded-full text-xs font-bold inline-block mb-2 uppercase tracking-wide">
                      {item.displayCategory}
                   </div>
                   <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                      {item.displayTitle}
                   </h1>
                </div>
                {renderPrice()}
             </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 pt-20 pb-12">
        {renderMeta()}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <section className="reveal active" style={{transitionDelay: '100ms'}}>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Deskripsi</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            </section>

            {type === 'destination' && item.mapUrl && (
               <section className="reveal active" style={{transitionDelay: '200ms'}}>
                 <h3 className="text-lg font-bold text-slate-900 mb-3">Lokasi</h3>
                 <div className="bg-gray-100 rounded-xl p-4 flex items-center justify-between border border-gray-200 hover:border-ocean-300 transition-colors group cursor-pointer" onClick={() => window.open(item.mapUrl, '_blank')}>
                    <div className="flex items-center gap-3">
                       <div className="bg-ocean-100 p-2 rounded-lg text-ocean-600 group-hover:scale-110 transition-transform">
                          <MapIcon size={24} />
                       </div>
                       <div>
                          <p className="font-bold text-slate-800 text-sm">Lihat di Google Maps</p>
                          <p className="text-xs text-gray-500">{item.location}</p>
                       </div>
                    </div>
                    <div className="text-ocean-600 font-bold text-sm hover:underline flex items-center gap-1">
                       Buka Peta <ArrowRight size={14}/>
                    </div>
                 </div>
               </section>
            )}

            {/* Seller Info */}
            {item.authorName && (
              <section className="bg-slate-50 p-4 rounded-xl border border-slate-100 reveal active" style={{transitionDelay: '200ms'}}>
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-ocean-400 to-ocean-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                       {item.authorName.charAt(0) || 'A'}
                    </div>
                    <div>
                       <p className="text-xs text-gray-500">Disediakan oleh</p>
                       <p className="font-bold text-slate-800">{item.authorName || 'Admin Official'}</p>
                    </div>
                 </div>
              </section>
            )}
            
            {/* Reviews Section Integration */}
            <ReviewSection itemId={id} title={type === 'product' ? 'Ulasan Produk' : 'Diskusi & Ulasan'} />

          </div>

          {/* Sidebar CTA */}
          <div className="md:col-span-1">
             <div className="sticky top-24 bg-white border border-gray-100 shadow-lg rounded-2xl p-6 reveal active" style={{transitionDelay: '300ms'}}>
                <p className="text-gray-500 text-sm mb-4">Tertarik dengan penawaran ini?</p>
                <button 
                  onClick={handleAction}
                  className="w-full bg-ocean-600 text-white py-3 rounded-xl font-bold hover:bg-ocean-700 transition-all shadow-lg shadow-ocean-500/30 flex items-center justify-center gap-2 mb-3 transform active:scale-95"
                >
                  {(type === 'product' || type === 'rental') ? <ShoppingBag size={18} /> : <Phone size={18} />}
                  {(type === 'product' || type === 'rental') ? 'Tambah Keranjang' : (type === 'destination' ? 'Tanya Info' : 'Booking Sekarang')}
                </button>
                <p className="text-center text-xs text-gray-400">
                   Transaksi aman & terpercaya langsung dengan pengelola.
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
