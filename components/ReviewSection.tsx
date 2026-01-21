import React, { useState } from 'react';
import { Star, ThumbsUp, Image as ImageIcon, Send, X, Camera, MessageCircle } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface ReviewSectionProps {
  itemId: string;
  title?: string;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ itemId, title = "Ulasan & Diskusi" }) => {
  const { getReviews, addReview, toggleLike } = useSocial();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const reviews = getReviews(itemId);
  
  const [newRating, setNewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [commentImage, setCommentImage] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCommentImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (newRating === 0) return alert('Mohon berikan rating bintang.');

    addReview(itemId, {
      userId: currentUser.id,
      userName: currentUser.name,
      rating: newRating,
      text: commentText,
      image: commentImage || undefined
    });

    // Reset Form
    setNewRating(0);
    setCommentText('');
    setCommentImage(null);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 animate-fade-in">
      <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
         {title} <span className="bg-ocean-100 text-ocean-700 text-xs px-2 py-1 rounded-full">{reviews.length}</span>
      </h3>

      {/* Add Review Form */}
      <div className="mb-8 bg-slate-50 p-4 rounded-xl border border-slate-100 transition-shadow focus-within:shadow-md">
         {!currentUser ? (
            <div className="text-center py-4">
                <p className="text-gray-500 mb-3">Ingin bergabung dalam diskusi?</p>
                <button 
                    onClick={() => navigate('/login')}
                    className="bg-ocean-600 text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-ocean-700 transition-colors"
                >
                    Masuk untuk Berkomentar
                </button>
            </div>
         ) : (
            <form onSubmit={handleSubmit}>
               {/* Rating Stars */}
               <div className="flex items-center gap-2 mb-4">
                  <span className="text-sm font-bold text-gray-600">Nilai:</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                        type="button"
                        key={star}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setNewRating(star)}
                        className="p-1 transition-transform hover:scale-110 focus:outline-none"
                        >
                        <Star 
                            size={24} 
                            fill={(hoverRating || newRating) >= star ? "#FBBF24" : "none"} 
                            className={(hoverRating || newRating) >= star ? "text-yellow-400" : "text-gray-300"} 
                        />
                        </button>
                    ))}
                  </div>
                  <span className="text-xs text-gray-400 ml-2">{(hoverRating || newRating) > 0 ? ((hoverRating || newRating) + '/5') : ''}</span>
               </div>
               
               {/* Text Area */}
               <textarea
                 value={commentText}
                 onChange={(e) => setCommentText(e.target.value)}
                 placeholder="Beri komentar......"
                 className="w-full p-3 rounded-xl border border-gray-200 focus:border-ocean-400 focus:ring-2 focus:ring-ocean-100 outline-none text-sm mb-3 bg-white resize-none"
                 rows={3}
                 required
               />
               
               {/* Image Preview */}
               {commentImage && (
                 <div className="relative w-24 h-24 mb-3 rounded-lg overflow-hidden group border border-gray-200 shadow-sm">
                    <img src={commentImage} alt="Preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setCommentImage(null)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-red-500 transition-colors">
                      <X size={12} />
                    </button>
                 </div>
               )}

               {/* Actions */}
               <div className="flex justify-between items-center pt-2 border-t border-gray-200/50">
                  <div className="relative">
                     <input type="file" id={`upload-${itemId}`} accept="image/*" onChange={handleImageUpload} className="hidden" />
                     <label htmlFor={`upload-${itemId}`} className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer hover:text-ocean-600 transition-colors bg-white px-3 py-1.5 rounded-lg border border-gray-200 hover:border-ocean-300">
                        <Camera size={16} /> <span className="hidden sm:inline">Foto</span>
                     </label>
                  </div>
                  <button type="submit" className="bg-ocean-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-ocean-700 transition-colors flex items-center gap-2 shadow-lg shadow-ocean-500/20 active:scale-95 transform">
                     <Send size={16} /> Kirim
                  </button>
               </div>
            </form>
         )}
      </div>

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.length === 0 ? (
           <div className="flex flex-col items-center justify-center text-center py-8 opacity-60">
             <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                <MessageCircle size={24} className="text-gray-400" />
             </div>
             <p className="text-gray-500 text-sm">Belum ada komentar. Jadilah yang pertama!</p>
           </div>
        ) : (
           reviews.map((review) => (
             <div key={review.id} className="flex gap-4 pb-6 border-b border-gray-50 last:border-0 last:pb-0 animate-fade-in">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ocean-100 to-ocean-200 flex items-center justify-center font-bold text-ocean-700 shrink-0 border-2 border-white shadow-sm">
                   {review.userAvatar ? <img src={review.userAvatar} className="w-full h-full rounded-full object-cover"/> : review.userName.charAt(0)}
                </div>
                <div className="flex-1">
                   <div className="flex justify-between items-start mb-1">
                      <div>
                         <h4 className="font-bold text-slate-900 text-sm">{review.userName}</h4>
                         <span className="text-[10px] text-gray-400 uppercase tracking-wide">{new Date(review.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-100">
                         {[...Array(5)].map((_, i) => (
                            <Star key={i} size={10} fill={i < review.rating ? "#FBBF24" : "none"} className={i < review.rating ? "text-yellow-400" : "text-gray-200"} />
                         ))}
                      </div>
                   </div>
                   <p className="text-sm text-gray-700 leading-relaxed mb-3">{review.text}</p>
                   {review.image && (
                      <div className="mb-3 rounded-lg overflow-hidden w-fit max-w-full border border-gray-100 shadow-sm">
                         <img src={review.image} alt="User review" className="h-40 object-cover hover:scale-105 transition-transform duration-500 cursor-zoom-in" />
                      </div>
                   )}
                   <div className="flex items-center gap-4">
                      <button className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-ocean-600 transition-colors">
                         <ThumbsUp size={14} /> Suka ({review.likes})
                      </button>
                      <button className="text-xs font-bold text-gray-400 hover:text-ocean-600 transition-colors">
                         Balas
                      </button>
                   </div>
                </div>
             </div>
           ))
        )}
      </div>
    </div>
  );
};
