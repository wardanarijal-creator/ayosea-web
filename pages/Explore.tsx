import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, MapPin, Filter, Tent, ShoppingBag, Truck, X, Map, MessageCircle } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocial } from '../context/SocialContext';

export const Explore: React.FC = () => {
  const { t } = useLanguage();
  const { destinations, activities, rentals, products } = useContent();
  const { getReviews, getAverageRating } = useSocial(); // Added getAverageRating
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get active category from URL or default to 'all'
  const activeTabId = searchParams.get('category') || 'all';
  const urlSearchQuery = searchParams.get('search') || '';

  const [localSearch, setLocalSearch] = useState(urlSearchQuery);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.05 });

    // Small timeout to allow DOM to render
    setTimeout(() => {
        const revealElements = document.querySelectorAll('.reveal');
        revealElements.forEach(el => observer.observe(el));
    }, 100);

    return () => observer.disconnect();
  }, [activeTabId, urlSearchQuery, destinations, activities, rentals, products]);

  // Sync local state with URL param only on mount or external change
  useEffect(() => {
    setLocalSearch(urlSearchQuery);
  }, [urlSearchQuery]);

  // Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Aggregate all searchable items with Indonesian Types
  const allSearchableItems = useMemo(() => {
    return [
      ...destinations.map(d => ({ id: d.id, name: d.name, type: 'Destinasi', categoryId: 'all', icon: MapPin })),
      ...activities.map(a => ({ id: a.id, name: a.title, type: 'Aktivitas', categoryId: 'activities', icon: Tent })),
      ...rentals.map(r => ({ id: r.id, name: r.name, type: 'Sewa', categoryId: 'rentals', icon: Truck })),
      ...products.map(p => ({ id: p.id, name: p.name, type: 'Produk', categoryId: 'products', icon: ShoppingBag })),
    ];
  }, [destinations, activities, rentals, products]);

  // Debounce logic for suggestions
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch.trim().length >= 2) {
        const query = localSearch.toLowerCase();
        const matches = allSearchableItems.filter(item => 
          item.name.toLowerCase().includes(query) || 
          item.type.toLowerCase().includes(query)
        ).slice(0, 6); // Limit to 6 suggestions
        
        setSuggestions(matches);
        setShowSuggestions(matches.length > 0);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [localSearch, allSearchableItems]);

  const tabs = [
    { id: 'all', label: t.explore.tabs.all },
    { id: 'beaches', label: t.explore.tabs.beaches },
    { id: 'fishing', label: t.explore.tabs.fishing },
    { id: 'mangroves', label: t.explore.tabs.mangroves },
    { id: 'rivers', label: t.explore.tabs.rivers },
    { id: 'activities', label: t.explore.tabs.activities },
    { id: 'rentals', label: t.explore.tabs.rentals },
    { id: 'products', label: t.explore.tabs.products },
  ];

  const handleTabClick = (id: string) => {
    const params: any = {};
    if (id !== 'all') params.category = id;
    if (urlSearchQuery) params.search = urlSearchQuery;
    setSearchParams(params);
  };

  const handleSearchSubmit = (overrideQuery?: string) => {
    const queryToUse = overrideQuery !== undefined ? overrideQuery : localSearch;
    const params: any = {};
    if (activeTabId !== 'all') params.category = activeTabId;
    if (queryToUse) params.search = queryToUse;
    setSearchParams(params);
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (item: any) => {
    setLocalSearch(item.name);
    // Optional: Switch category based on suggestion type? 
    // For now, let's just search the name across the current or all categories.
    handleSearchSubmit(item.name);
  };

  const clearSearch = () => {
    setLocalSearch('');
    handleSearchSubmit('');
  };

  // --- Filtering Logic ---
  
  const filterBySearch = (item: any) => {
    if (!urlSearchQuery) return true;
    const term = urlSearchQuery.toLowerCase();
    const name = item.name || item.title || '';
    const desc = item.description || '';
    const loc = item.location || '';
    return name.toLowerCase().includes(term) || desc.toLowerCase().includes(term) || loc.toLowerCase().includes(term);
  };

  const filteredDestinations = destinations.filter(item => {
    if (item.status && item.status !== 'approved') return false; 
    const matchesSearch = filterBySearch(item);
    if (!matchesSearch) return false;
    
    if (activeTabId === 'all') return true;
    if (activeTabId === 'beaches') return item.type === 'Beach';
    if (activeTabId === 'mangroves') return item.type === 'Mangrove';
    if (activeTabId === 'rivers') return item.type === 'River';
    if (activeTabId === 'fishing') return item.type === 'Fishing';
    return false;
  });

  const filteredActivities = activities.filter(item => {
    const matchesSearch = filterBySearch(item);
    if (!matchesSearch) return false;
    if (activeTabId === 'all' || activeTabId === 'activities') return true;
    return false;
  });

  const filteredRentals = rentals.filter(item => {
    if (item.status && item.status !== 'approved') return false;
    const matchesSearch = filterBySearch(item);
    if (!matchesSearch) return false;
    if (activeTabId === 'all' || activeTabId === 'rentals') return true;
    return false;
  });

  const filteredProducts = products.filter(item => {
    if (item.status && item.status !== 'approved') return false;
    const matchesSearch = filterBySearch(item);
    if (!matchesSearch) return false;
    if (activeTabId === 'all' || activeTabId === 'products') return true;
    return false;
  });

  const hasResults = filteredDestinations.length > 0 || filteredActivities.length > 0 || filteredRentals.length > 0 || filteredProducts.length > 0;

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-ocean-900 text-white py-16 rounded-b-[3rem] shadow-2xl shadow-ocean-900/40 mb-8 relative overflow-visible">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 rounded-b-[3rem] overflow-hidden"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-20 reveal active">
          <h1 className="text-4xl md:text-5xl font-black mb-4 drop-shadow-md">{t.explore.title}</h1>
          <p className="text-ocean-200 mb-10 max-w-2xl text-lg font-medium">{t.explore.subtitle}</p>
          
          <div ref={searchContainerRef} className="max-w-xl relative">
            <div className="flex gap-2 bg-white/10 backdrop-blur-md p-2 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] border border-white/20 relative z-30 transition-all focus-within:bg-white/20">
              <Search className="text-white ml-3 my-auto drop-shadow" />
              <input 
                type="text" 
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                placeholder={t.explore.searchPlaceholder}
                className="w-full bg-transparent border-none focus:ring-0 text-white placeholder-ocean-200 outline-none px-2 font-medium"
                autoComplete="off"
              />
              {localSearch && (
                <button onClick={clearSearch} className="text-white/70 hover:text-white my-auto px-2">
                  <X size={16} />
                </button>
              )}
              <button 
                onClick={() => handleSearchSubmit()}
                className="bg-white text-ocean-900 px-8 py-3 rounded-xl font-bold hover:bg-ocean-50 transition-colors shadow-lg active:scale-95 transform"
              >
                {t.explore.searchBtn}
              </button>
            </div>

            {/* Autocomplete Dropdown */}
            {showSuggestions && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-40 animate-[fadeIn_0.2s_ease-out]">
                <ul>
                  {suggestions.map((item) => (
                    <li key={item.id + item.type}>
                      <button 
                        onClick={() => handleSuggestionClick(item)}
                        className="w-full text-left px-4 py-3 hover:bg-ocean-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0"
                      >
                        <div className="bg-gray-100 p-2 rounded-lg text-gray-500">
                           <item.icon size={16} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{item.name}</p>
                          <p className="text-xs text-gray-400">{item.type}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Search Query Indicator */}
        {urlSearchQuery && (
          <div className="mb-6 text-slate-600 font-medium reveal active">
            {t.explore.resultsFor} <span className="font-bold text-slate-900 bg-yellow-100 px-2 py-1 rounded">"{urlSearchQuery}"</span>
          </div>
        )}

        {/* Filters */}
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-6 mb-4 px-1 reveal active" style={{transitionDelay: '100ms'}}>
          <div className="p-3 bg-white rounded-xl shadow-md border border-gray-100 text-gray-500 shrink-0">
            <Filter size={20} />
          </div>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`px-6 py-3 rounded-xl whitespace-nowrap transition-all font-bold text-sm shadow-sm hover:shadow-md active:scale-95 border ${
                activeTabId === tab.id 
                  ? 'bg-gradient-to-r from-ocean-500 to-ocean-600 text-white border-transparent shadow-ocean-500/30' 
                  : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Grid Container */}
        <div className="space-y-16">
          
          {!hasResults && (
            <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-300 shadow-sm reveal active">
              <p className="text-gray-400 text-xl font-bold">{t.explore.noResults}</p>
              <button onClick={clearSearch} className="mt-4 text-ocean-600 font-bold hover:underline">Hapus Pencarian</button>
            </div>
          )}

          {/* Destinations Logic */}
          {filteredDestinations.length > 0 && (
            <section>
               {(activeTabId === 'all' || urlSearchQuery) && (
                 <div className="flex items-center gap-4 mb-6 reveal active">
                    <div className="w-10 h-10 rounded-xl bg-ocean-100 flex items-center justify-center text-ocean-600 font-bold shadow-inner">D</div>
                    <h2 className="text-2xl font-black text-slate-800">{t.stats.destinations}</h2>
                 </div>
               )}
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredDestinations.map((item, idx) => (
                  <div key={item.id} className={`reveal stagger-${(idx % 3) + 1} bg-white rounded-[2rem] overflow-hidden shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] hover:-translate-y-2 transition-all duration-300 border border-white/50 group`}>
                      <div className="h-56 overflow-hidden relative m-2 rounded-[1.5rem] shadow-inner">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-ocean-800 font-bold text-xs px-3 py-1 rounded-full shadow-lg">
                            {item.type}
                        </div>
                        <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1">
                            <MessageCircle size={10} /> {getReviews(item.id).length}
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-black text-xl text-slate-800">{item.name}</h3>
                            <span className="flex items-center text-xs font-bold text-yellow-800 bg-yellow-100 px-2 py-1 rounded-lg border border-yellow-200">
                              ★ {getReviews(item.id).length > 0 ? getAverageRating(item.id) : item.rating}
                            </span>
                        </div>
                        <div className="flex items-center text-gray-500 text-sm mb-4 font-medium">
                            <MapPin size={16} className="mr-1 text-ocean-500" /> {item.location}
                        </div>
                        <p className="text-gray-600 text-sm line-clamp-2 mb-6 leading-relaxed">
                            {item.description}
                        </p>
                        <div className="flex gap-2">
                           <Link to={`/destination/${item.id}`} className="flex-1 py-3 rounded-xl bg-slate-50 text-ocean-700 font-bold hover:bg-ocean-600 hover:text-white transition-all shadow-sm border border-slate-200 text-center flex items-center justify-center">
                               {t.explore.viewDetails}
                           </Link>
                           {item.mapUrl && (
                             <a 
                               href={item.mapUrl} 
                               target="_blank" 
                               rel="noopener noreferrer" 
                               className="px-4 py-3 rounded-xl bg-ocean-100 text-ocean-600 font-bold hover:bg-ocean-200 transition-colors shadow-sm flex items-center justify-center"
                               title="Lihat di Peta"
                             >
                               <Map size={20} />
                             </a>
                           )}
                        </div>
                      </div>
                  </div>
                ))}
               </div>
            </section>
          )}

          {/* Activities Logic */}
          {filteredActivities.length > 0 && (
             <section>
               {(activeTabId === 'all' || urlSearchQuery) && (
                 <div className="flex items-center gap-4 mb-6 reveal active">
                    <div className="w-10 h-10 rounded-xl bg-mangrove-100 flex items-center justify-center text-mangrove-600 font-bold shadow-inner">A</div>
                    <h2 className="text-2xl font-black text-slate-800">{t.explore.tabs.activities}</h2>
                 </div>
               )}
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredActivities.map((item, idx) => (
                  <div key={item.id} className={`reveal stagger-${(idx % 3) + 1} bg-white rounded-[2rem] overflow-hidden shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] hover:-translate-y-2 transition-all duration-300 border border-white/50 group`}>
                      <div className="h-56 overflow-hidden relative m-2 rounded-[1.5rem] shadow-inner">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 left-3 bg-mangrove-600 text-white font-bold text-xs px-3 py-1 rounded-full shadow-lg">
                            {t.explore.tabs.activities}
                        </div>
                        <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1">
                            <MessageCircle size={10} /> {getReviews(item.id).length}
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-black text-xl text-slate-800 mb-2">{item.title}</h3>
                        <div className="flex items-center text-gray-500 text-sm mb-4 font-medium">
                            <span className="bg-slate-100 px-2 py-1 rounded-lg mr-2 border border-slate-200">{item.type}</span>
                            <span>{item.duration}</span>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                            <span className="text-ocean-700 font-black text-lg">
                              Rp {item.price.toLocaleString('id-ID')}
                            </span>
                            <Link to={`/activity/${item.id}`} className="px-6 py-2 bg-ocean-600 text-white rounded-xl text-sm font-bold hover:bg-ocean-700 shadow-lg shadow-ocean-500/30">
                              {t.explore.book}
                            </Link>
                        </div>
                      </div>
                  </div>
                ))}
               </div>
             </section>
          )}

          {/* Rentals Logic */}
          {filteredRentals.length > 0 && (
             <section>
               {(activeTabId === 'all' || urlSearchQuery) && (
                 <div className="flex items-center gap-4 mb-6 reveal active">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 font-bold shadow-inner">R</div>
                    <h2 className="text-2xl font-black text-slate-800">{t.explore.tabs.rentals}</h2>
                 </div>
               )}
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredRentals.map((item, idx) => (
                  <div key={item.id} className={`reveal stagger-${(idx % 3) + 1} bg-white rounded-[2rem] overflow-hidden shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] hover:-translate-y-2 transition-all duration-300 border border-white/50 group`}>
                      <div className="h-56 overflow-hidden relative m-2 rounded-[1.5rem] shadow-inner">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 left-3 bg-orange-500 text-white font-bold text-xs px-3 py-1 rounded-full shadow-lg">
                            {t.explore.rent}
                        </div>
                        <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1">
                            <MessageCircle size={10} /> {getReviews(item.id).length}
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-black text-xl text-slate-800 mb-2">{item.name}</h3>
                        <div className="flex items-center text-gray-500 text-sm mb-3 font-medium">
                            <span className="bg-slate-100 px-2 py-1 rounded-lg mr-2 border border-slate-200">{item.category}</span>
                            <span>{item.unit}</span>
                        </div>
                        <p className="text-gray-500 text-sm line-clamp-2 mb-4">{item.description}</p>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-ocean-700 font-black text-lg">
                              Rp {item.price.toLocaleString('id-ID')}
                            </span>
                            <Link to={`/rental/${item.id}`} className="px-6 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 shadow-lg shadow-orange-500/30">
                              {t.explore.rent}
                            </Link>
                        </div>
                      </div>
                  </div>
                ))}
               </div>
             </section>
          )}

          {/* Products Logic */}
          {filteredProducts.length > 0 && (
             <section>
               {(activeTabId === 'all' || urlSearchQuery) && (
                 <div className="flex items-center gap-4 mb-6 reveal active">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 font-bold shadow-inner">P</div>
                    <h2 className="text-2xl font-black text-slate-800">{t.explore.tabs.products}</h2>
                 </div>
               )}
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map((item, idx) => (
                  <div key={item.id} className={`reveal stagger-${(idx % 3) + 1} bg-white rounded-[2rem] overflow-hidden shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] hover:-translate-y-2 transition-all duration-300 border border-white/50 group`}>
                      <div className="h-56 overflow-hidden relative m-2 rounded-[1.5rem] shadow-inner">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 left-3 bg-purple-500 text-white font-bold text-xs px-3 py-1 rounded-full shadow-lg">
                            {t.explore.buy}
                        </div>
                        <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1">
                            <MessageCircle size={10} /> {getReviews(item.id).length}
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-black text-xl text-slate-800 mb-2">{item.name}</h3>
                        <div className="flex items-center text-gray-500 text-sm mb-3 font-medium">
                            <span className="bg-slate-100 px-2 py-1 rounded-lg mr-2 border border-slate-200">{item.category}</span>
                            <span>{t.explore.stock}: {item.stock}</span>
                        </div>
                        <p className="text-gray-500 text-sm line-clamp-2 mb-4">{item.description}</p>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-ocean-700 font-black text-lg">
                              Rp {item.price.toLocaleString('id-ID')}
                            </span>
                            <Link to={`/product/${item.id}`} className="px-6 py-2 bg-purple-600 text-white rounded-xl text-sm font-bold hover:bg-purple-700 shadow-lg shadow-purple-500/30">
                              {t.explore.buy}
                            </Link>
                        </div>
                      </div>
                  </div>
                ))}
               </div>
             </section>
          )}

        </div>
      </div>
    </div>
  );
};