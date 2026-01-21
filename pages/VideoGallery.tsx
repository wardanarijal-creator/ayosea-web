import React, { useState } from 'react';
import { PlayCircle, Filter, Heart, MessageCircle, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocial } from '../context/SocialContext';
import { ReviewSection } from '../components/ReviewSection';

export const VideoGallery: React.FC = () => {
  const { t } = useLanguage();
  const { videos } = useContent();
  const { getLikeCount, hasUserLiked, toggleLike } = useSocial();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showCommentsModal, setShowCommentsModal] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: t.video.categories.all },
    { id: 'Fishing', label: t.video.categories.fishing },
    { id: 'Tourism', label: t.video.categories.tourism },
    { id: 'Vlog', label: t.video.categories.vlog },
    { id: 'Tips', label: t.video.categories.tips },
  ];

  const filteredVideos = activeCategory === 'all' 
    ? videos 
    : videos.filter(v => v.category === activeCategory);

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold mb-4">{t.video.title}</h1>
          <p className="text-slate-200 mb-0 max-w-2xl">{t.video.subtitle}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-4 mb-8">
          <div className="p-2 bg-white rounded-lg border border-gray-200 text-gray-500">
            <Filter size={20} />
          </div>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2 rounded-full whitespace-nowrap transition-all ${
                activeCategory === cat.id 
                  ? 'bg-ocean-600 text-white shadow-md shadow-ocean-600/20' 
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((item) => {
            const isLiked = hasUserLiked(item.id);
            const likeCount = getLikeCount(item.id);

            return (
              <div 
                key={item.id} 
                className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-gray-100 group animate-fade-in flex flex-col"
              >
                <a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="block relative h-56 overflow-hidden">
                  <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                     <div className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                        <PlayCircle size={48} fill="currentColor" className="opacity-90" />
                     </div>
                  </div>
                  <div className="absolute top-3 left-3 bg-ocean-600 text-white text-xs px-2 py-1 rounded shadow-sm">
                      {item.category}
                  </div>
                </a>
                
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-2 leading-tight">
                      {item.title}
                  </h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-1">
                      {item.description}
                  </p>
                  
                  {/* Social Actions */}
                  <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-auto">
                     <div className="flex items-center gap-4">
                        <button 
                          onClick={(e) => { e.preventDefault(); toggleLike(item.id); }}
                          className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                        >
                          <Heart size={18} fill={isLiked ? "currentColor" : "none"} /> {likeCount}
                        </button>
                        <button 
                          onClick={(e) => { e.preventDefault(); setShowCommentsModal(item.id); }}
                          className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-ocean-600 transition-colors"
                        >
                           <MessageCircle size={18} /> Komentar
                        </button>
                     </div>
                     <a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-ocean-600 hover:underline">
                        Tonton di YT
                     </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredVideos.length === 0 && (
           <div className="col-span-full text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
             <p className="text-gray-500 text-lg">Tidak ada video ditemukan untuk kategori ini.</p>
           </div>
        )}
      </div>

      {/* Comments Modal */}
      {showCommentsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] animate-fade-in relative">
             <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                <h3 className="font-bold text-lg text-slate-800">Komentar Video</h3>
                <button onClick={() => setShowCommentsModal(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
             </div>
             <div className="p-0 overflow-y-auto">
                <div className="p-4">
                  <ReviewSection itemId={showCommentsModal} title="Diskusi" />
                </div>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};
