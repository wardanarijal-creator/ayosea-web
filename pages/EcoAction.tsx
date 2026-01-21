import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sprout, Droplets, Trash2, HeartHandshake, ThumbsUp, MessageCircle, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSocial } from '../context/SocialContext';
import { ReviewSection } from '../components/ReviewSection';

export const EcoAction: React.FC = () => {
  const { t } = useLanguage();
  const { hash } = useLocation();
  const { toggleLike, getLikeCount, hasUserLiked, getReviews } = useSocial();
  const [showCommentsModal, setShowCommentsModal] = useState<string | null>(null);

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [hash]);

  const ActionCard = ({ id, title, desc, icon: Icon, colorClass, btnText }: any) => {
    const isLiked = hasUserLiked(id);
    const likes = getLikeCount(id);
    const commentCount = getReviews(id).length;

    return (
      <div id={id} className="flex flex-col gap-4 p-6 rounded-2xl bg-white shadow-sm hover:shadow-lg transition-all border border-transparent hover:border-slate-100 group">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass}`}>
          <Icon size={24} />
        </div>
        <h3 className="text-2xl font-bold text-slate-900">{title}</h3>
        <p className="text-gray-600 leading-relaxed flex-1">
          {desc}
        </p>
        <div className="flex items-center justify-between pt-4 border-t border-gray-50 mt-2">
           <div className="flex gap-4">
               <button 
                 onClick={() => toggleLike(id)}
                 className={`flex items-center gap-2 text-sm font-medium transition-colors ${isLiked ? 'text-ocean-600' : 'text-gray-400 hover:text-ocean-600'}`}
               >
                  <ThumbsUp size={18} fill={isLiked ? "currentColor" : "none"} /> {likes || ''}
               </button>
               <button 
                 onClick={() => setShowCommentsModal(id)}
                 className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-ocean-600 transition-colors"
               >
                  <MessageCircle size={18} /> {commentCount > 0 ? commentCount : ''}
               </button>
           </div>
           <button className={`font-bold hover:underline ${colorClass.replace('bg-', 'text-').replace('-100', '-700')}`}>{btnText} →</button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-12">
      <div className="bg-mangrove-900 text-white py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] opacity-10"></div>
        <h1 className="text-4xl font-bold mb-4 relative z-10">{t.eco.title}</h1>
        <p className="text-mangrove-200 max-w-2xl mx-auto text-lg relative z-10">
          {t.eco.subtitle}
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <ActionCard 
             id="mangrove" 
             title={t.eco.mangrove} 
             desc={t.eco.mangroveDesc} 
             icon={Sprout} 
             colorClass="bg-mangrove-100 text-mangrove-600"
             btnText={t.eco.joinBtn}
          />
          <ActionCard 
             id="cleanup" 
             title={t.eco.cleanup} 
             desc={t.eco.cleanupDesc} 
             icon={Trash2} 
             colorClass="bg-blue-100 text-blue-600"
             btnText={t.eco.volBtn}
          />
          <ActionCard 
             id="river" 
             title={t.eco.river} 
             desc={t.eco.riverDesc} 
             icon={Droplets} 
             colorClass="bg-cyan-100 text-cyan-600"
             btnText={t.eco.learnBtn}
          />
          <ActionCard 
             id="umkm" 
             title={t.eco.umkm} 
             desc={t.eco.umkmDesc} 
             icon={HeartHandshake} 
             colorClass="bg-orange-100 text-orange-600"
             btnText={t.eco.supportBtn}
          />
        </div>
      </div>

      {/* Comments Modal */}
      {showCommentsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] animate-[scaleIn_0.2s_ease-out] relative">
             <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                <h3 className="font-bold text-lg text-slate-800">Diskusi Aksi Lingkungan</h3>
                <button onClick={() => setShowCommentsModal(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
             </div>
             <div className="p-0 overflow-y-auto">
                <div className="p-4">
                  <ReviewSection itemId={showCommentsModal} title="Komentar" />
                </div>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};