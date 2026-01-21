import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, MapPin, Search, Camera, 
  Umbrella, Trees, Droplets, Fish, Tent, 
  Utensils, Home as HomeIcon, Calendar, Bus, 
  ShoppingBag, Video, MessageCircle
} from 'lucide-react';
import { AppDownloadButton } from '../components/AppDownloadButton';
import { useContent } from '../context/ContentContext';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSocial } from '../context/SocialContext';

// Simple Typewriter Hook
const useTypewriter = (text: string, speed: number = 50) => {
  const [displayText, setDisplayText] = useState('');
  
  useEffect(() => {
    let i = 0;
    setDisplayText('');
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayText((prev) => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return displayText;
};

export const Home: React.FC = () => {
  const { t } = useLanguage();
  const { destinations } = useContent();
  const { getReviews, getAverageRating } = useSocial(); // Added getAverageRating
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  
  // Use the typewriter hook for the dynamic part of the title
  const typedTitle = useTypewriter(t.hero.titleEnd, 100);

  // Scroll Observer Logic
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.1 });

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, [destinations]); // Re-run if content changes

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/explore?search=${encodeURIComponent(heroSearch)}`);
    }
  };

  const menuItems = [
    { 
      id: 'beach', 
      label: t.menu.beach, 
      icon: Umbrella, 
      color: 'from-blue-400 to-blue-600', 
      shadow: 'shadow-blue-500/40',
      link: '/explore?category=beaches' 
    },
    { 
      id: 'mangrove', 
      label: t.menu.mangrove, 
      icon: Trees, 
      color: 'from-emerald-400 to-emerald-600', 
      shadow: 'shadow-emerald-500/40',
      link: '/explore?category=mangroves' 
    },
    { 
      id: 'river', 
      label: t.menu.river, 
      icon: Droplets, 
      color: 'from-cyan-400 to-cyan-600', 
      shadow: 'shadow-cyan-500/40',
      link: '/explore?category=rivers' 
    },
    { 
      id: 'fishing', 
      label: t.menu.fishing, 
      icon: Fish, 
      color: 'from-sky-400 to-sky-600', 
      shadow: 'shadow-sky-500/40',
      link: '/explore?category=fishing' 
    },
    { 
      id: 'camping', 
      label: t.menu.camping, 
      icon: Tent, 
      color: 'from-orange-400 to-orange-600', 
      shadow: 'shadow-orange-500/40',
      link: '/explore?category=activities' 
    },
    { 
      id: 'food', 
      label: t.menu.food, 
      icon: Utensils, 
      color: 'from-red-400 to-red-600', 
      shadow: 'shadow-red-500/40',
      link: '/explore?category=products' 
    },
    { 
      id: 'homestay', 
      label: t.menu.homestay, 
      icon: HomeIcon, 
      color: 'from-indigo-400 to-indigo-600', 
      shadow: 'shadow-indigo-500/40',
      link: '/explore?category=rentals' 
    },
    { 
      id: 'events', 
      label: t.menu.events, 
      icon: Calendar, 
      color: 'from-violet-400 to-violet-600', 
      shadow: 'shadow-violet-500/40',
      link: '/explore?category=activities' 
    },
    { 
      id: 'transport', 
      label: t.menu.transport, 
      icon: Bus, 
      color: 'from-yellow-400 to-yellow-600', 
      shadow: 'shadow-yellow-500/40',
      link: '/explore?category=rentals' 
    },
    { 
      id: 'souvenir', 
      label: t.menu.souvenir, 
      icon: ShoppingBag, 
      color: 'from-pink-400 to-pink-600', 
      shadow: 'shadow-pink-500/40',
      link: '/explore?category=products' 
    },
    { 
      id: 'photograph', 
      label: t.menu.photograph, 
      icon: Camera, 
      color: 'from-rose-400 to-rose-600', 
      shadow: 'shadow-rose-500/40',
      link: '/explore?category=rentals' 
    },
  ];

  const categoriesList = [
    { name: 'Pantai', imgId: 10 },
    { name: 'Mangrove', imgId: 11 },
    { name: 'Sungai', imgId: 12 },
    { name: 'Camping', imgId: 13 },
    { name: 'Kuliner', imgId: 14 },
    { name: 'Homestay', imgId: 15 },
  ];

  const handleMapClick = (e: React.MouseEvent, url?: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (url) {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="flex flex-col pb-24 md:pb-0 font-sans overflow-x-hidden">
      {/* Hero / Banner Section */}
      <section className="relative h-[35rem] md:h-[550px] w-full overflow-hidden shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] rounded-b-[3rem] z-10 border-b-4 border-white/20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/1920/1080?random=10" 
            alt="Pesisir Malang Selatan" 
            className="w-full h-full object-cover transform scale-105 animate-[pulse_10s_ease-in-out_infinite]"
          />
          {/* Advanced Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-ocean-900/60 to-transparent mix-blend-multiply"></div>
        </div>

        <div className="relative z-10 h-full flex flex-col justify-end pb-24 px-6 md:px-16 text-white text-center md:text-left reveal active">
          <div className="inline-block px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-bold uppercase tracking-widest mb-4 shadow-lg w-fit mx-auto md:mx-0 animate-bounce-slow">
            {t.hero.tag}
          </div>
          <h1 className="text-4xl md:text-7xl font-black mb-4 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] tracking-tight leading-tight min-h-[5rem] md:min-h-[auto]">
            {t.hero.titleStart} <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-300 filter drop-shadow-sm">
              {typedTitle}<span className="animate-pulse">|</span>
            </span>
          </h1>
          <p className="text-base md:text-2xl text-gray-100 max-w-2xl mx-auto md:mx-0 font-medium drop-shadow-md leading-relaxed mb-8 opacity-0 animate-[fadeIn_1s_ease-out_0.5s_forwards]">
            {t.hero.subtitle}
          </p>
          
          {/* Search Bar */}
          <div className="w-full max-w-2xl mx-auto md:mx-0 mt-2 relative z-30 reveal stagger-1">
            <form onSubmit={handleHeroSearch} className="relative group">
              <div className="absolute inset-0 bg-ocean-400 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
              
              <div className="relative flex items-center bg-white/10 backdrop-blur-xl border border-white/40 rounded-2xl p-2 shadow-2xl transition-all hover:bg-white/20 hover:border-white/50 focus-within:bg-white/30 focus-within:border-white/80">
                <Search className="text-white ml-3 w-6 h-6 drop-shadow-sm" />
                <input 
                  type="text" 
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder={t.explore.searchPlaceholder}
                  className="flex-1 bg-transparent border-none text-white placeholder-white/80 px-4 py-3 focus:ring-0 text-lg font-medium outline-none"
                />
                <button 
                  type="submit"
                  className="bg-ocean-500 hover:bg-ocean-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-ocean-500/30 transform active:scale-95"
                >
                  {t.explore.searchBtn}
                </button>
              </div>
            </form>
          </div>

        </div>
      </section>

      {/* Quick Menu Grid */}
      <section className="relative -mt-16 z-20 px-4 mb-8">
        <div className="max-w-7xl mx-auto glass-card rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] p-6 md:p-10 relative overflow-hidden reveal active">
          {/* Glossy shine effect */}
          <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none"></div>
          
          <div className="grid grid-cols-5 md:grid-cols-11 gap-y-8 gap-x-2 md:gap-x-4 relative z-10 justify-items-center">
            {menuItems.map((item, index) => (
              <Link key={item.id} to={item.link} className="flex flex-col items-center group cursor-pointer w-full" style={{transitionDelay: `${index * 50}ms`}}>
                <div className={`
                    w-16 h-16 md:w-20 md:h-20
                    rounded-2xl md:rounded-[1.5rem] 
                    bg-gradient-to-br ${item.color}
                    flex items-center justify-center mb-3 
                    ${item.shadow} shadow-lg
                    border-t border-l border-white/30
                    group-hover:-translate-y-3 group-hover:rotate-3
                    transition-all duration-300 
                    group-active:scale-95 group-active:shadow-inner
                    relative overflow-hidden
                  `}>
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/40 to-transparent pointer-events-none"></div>
                  <item.icon 
                    size={32} 
                    strokeWidth={1.5}
                    className="text-white drop-shadow-md relative z-10 transition-transform group-hover:scale-110" 
                  />
                </div>
                <span className="text-[10px] md:text-xs text-center text-slate-700 font-bold leading-tight px-1 group-hover:text-ocean-700 transition-colors drop-shadow-sm">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Cards */}
      <section className="py-8 mb-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-4 mb-8 reveal">
             <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center shadow-lg text-white font-bold text-2xl animate-bounce-slow">
               #
             </div>
             <div>
                <h2 className="text-2xl md:text-3xl font-black text-slate-800 uppercase tracking-wide">
                  {t.home.categoriesTitle}
                </h2>
                <p className="text-slate-500 font-medium">Temukan nuansa liburanmu</p>
             </div>
          </div>
          
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 md:gap-6">
             {categoriesList.map((cat, idx) => (
               <Link to="/explore" key={idx} className={`reveal stagger-${(idx % 4) + 1} block relative h-32 md:h-48 rounded-3xl overflow-hidden group shadow-[0_10px_20px_rgba(0,0,0,0.1)] hover:shadow-[0_25px_50px_rgba(0,0,0,0.25)] hover:-translate-y-2 transition-all duration-300 ring-4 ring-white`}>
                  <img src={`https://picsum.photos/300/300?random=${cat.imgId + 50}`} alt={cat.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"/>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 flex items-end p-4">
                    <span className="text-sm md:text-lg font-bold text-white tracking-wide drop-shadow-md">{cat.name}</span>
                  </div>
               </Link>
             ))}
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="py-12 bg-slate-100/50">
        <div className="max-w-7xl mx-auto px-4 w-full">
          <div className="flex justify-between items-end mb-8 reveal">
            <div>
               <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">{t.home.popularTitle}</h2>
               <p className="text-slate-500 text-base mt-2 font-medium">{t.home.popularDesc}</p>
            </div>
            <Link to="/explore" className="group hidden md:flex items-center gap-2 text-ocean-600 font-bold bg-white px-5 py-2.5 rounded-full shadow-md border border-gray-100 hover:shadow-lg hover:text-ocean-700 transition-all">
              {t.home.viewAll} 
              <div className="bg-ocean-100 p-1 rounded-full group-hover:translate-x-1 transition-transform"><ArrowRight size={16} /></div>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {destinations.slice(0, 4).map((dest, idx) => (
              <div key={dest.id} className={`reveal stagger-${idx + 1} group flex flex-col bg-white rounded-[2rem] overflow-hidden shadow-[0_15px_30px_rgba(0,0,0,0.08)] hover:shadow-[0_30px_60px_rgba(0,0,0,0.2)] hover:-translate-y-3 transition-all duration-500 border border-white/50 relative`}>
                
                <div className="relative h-64 md:h-72 overflow-hidden p-2 bg-white">
                  <div className="w-full h-full rounded-[1.5rem] overflow-hidden relative shadow-inner">
                      <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xl border border-white/50 px-3 py-1.5 rounded-xl text-xs font-black text-ocean-700 uppercase tracking-wider shadow-lg flex items-center gap-1">
                        <MapPin size={10} /> {dest.type}
                      </div>
                      
                      {/* Comment Indicator */}
                      <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                         <MessageCircle size={10} /> {getReviews(dest.id).length}
                      </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-col flex-grow relative">
                   <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-black text-slate-800 leading-tight group-hover:text-ocean-600 transition-colors">{dest.name}</h3>
                      <div className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-lg shadow-sm flex items-center gap-1 shrink-0">
                        <span>★</span> {getReviews(dest.id).length > 0 ? getAverageRating(dest.id) : dest.rating}
                      </div>
                   </div>
                   
                   <div 
                     className="flex items-center text-gray-500 text-sm mt-auto mb-4 group/location cursor-pointer hover:text-ocean-600 transition-colors"
                     onClick={(e) => handleMapClick(e, dest.mapUrl)}
                     title={dest.mapUrl ? "Lihat di Google Maps" : ""}
                   >
                     <MapPin size={16} className="mr-1 text-ocean-500" /> 
                     <span className="truncate font-medium">{dest.location}</span>
                   </div>

                   <Link 
                     to={`/destination/${dest.id}`}
                     className="w-full h-10 bg-slate-50 rounded-xl flex items-center justify-center text-ocean-600 font-bold text-sm group-hover:bg-ocean-500 group-hover:text-white transition-colors shadow-inner group-hover:shadow-lg"
                   >
                      Lihat Detail
                   </Link>
                </div>
              </div>
            ))}
          </div>
          
           <div className="mt-8 text-center md:hidden reveal">
            <Link to="/explore" className="inline-flex items-center gap-2 text-ocean-600 font-bold bg-white px-6 py-3 rounded-full shadow-lg border border-gray-100 active:scale-95 transition-transform">
              {t.home.viewAll} <ArrowRight size={16} />
            </Link>
           </div>
        </div>
      </section>

      {/* App Download Banner */}
      <section className="mt-16 mx-4 md:mx-auto max-w-7xl mb-12 relative rounded-[3rem] overflow-hidden shadow-[0_40px_80px_-20px_rgba(14,165,233,0.5)] border-4 border-white reveal">
        <div className="absolute inset-0 bg-gradient-to-br from-ocean-600 to-mangrove-600"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-yellow-400/20 rounded-full blur-3xl -ml-20 -mb-20"></div>
        
        <div className="relative z-10 p-10 md:p-20 text-center text-white flex flex-col items-center">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center mb-6 shadow-inner border border-white/30 rotate-12 hover:rotate-0 transition-transform duration-500">
             <Camera size={40} className="text-white drop-shadow-md" />
          </div>
          <h2 className="text-3xl md:text-5xl font-black mb-6 drop-shadow-lg max-w-3xl leading-tight">{t.home.appTitle}</h2>
          <p className="text-ocean-50 text-base md:text-xl mb-10 max-w-2xl font-medium drop-shadow-md">
            {t.home.appDesc}
          </p>
          <div className="transform hover:scale-105 transition-transform duration-300">
             <AppDownloadButton variant="white" label={t.download.label} className="py-4 px-10 shadow-[0_20px_40px_rgba(0,0,0,0.3)] text-xl font-bold text-ocean-800 rounded-2xl border-b-4 border-gray-200 active:border-b-0 active:translate-y-1" />
          </div>
        </div>
      </section>
    </div>
  );
};