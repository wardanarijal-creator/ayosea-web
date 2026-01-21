import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Anchor, Globe, Search, Bell, ShoppingCart, User, LogOut, LayoutDashboard } from 'lucide-react';
import { AppDownloadButton } from './AppDownloadButton';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useTransaction } from '../context/TransactionContext';

interface NavbarProps {
  isAdmin: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ isAdmin }) => {
  const { language, setLanguage, t } = useLanguage();
  const { currentUser, logout } = useAuth();
  const { itemCount, toggleCart } = useTransaction();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  // Add scroll effect for 3D depth
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'id' : 'en');
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  return (
    <nav className={`fixed top-0 w-full z-40 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20' 
        : 'bg-white border-b border-gray-100 shadow-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-2 sm:gap-4">
          
          {/* Brand / Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="bg-gradient-to-br from-ocean-500 to-ocean-700 text-white p-2 rounded-xl shadow-lg shadow-ocean-500/30 transform group-hover:scale-105 transition-transform duration-300">
              <Anchor size={22} />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-lg sm:text-xl font-extrabold text-slate-800 tracking-tight drop-shadow-sm leading-none">AYOSEA</span>
              <span className="text-[0.6rem] text-ocean-600 font-bold tracking-widest leading-none hidden sm:block">ECO-TOURISM</span>
            </div>
          </Link>

          {/* Search Bar - Center (Shopee Style) with Depth */}
          {!isAdmin && (
            <div className="flex-1 max-w-2xl mx-2 sm:mx-8 hidden md:block">
              <form onSubmit={handleSearch} className="relative group">
                <div className="absolute inset-0 bg-ocean-200 rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.explore.searchPlaceholder}
                  className="relative w-full bg-gray-50/80 border border-gray-200 focus:bg-white focus:border-ocean-300 rounded-xl py-2.5 pl-10 pr-12 outline-none text-sm transition-all shadow-inner focus:shadow-md"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <button 
                  type="submit"
                  className="absolute right-1.5 top-1.5 bottom-1.5 bg-gradient-to-r from-ocean-500 to-ocean-600 text-white px-4 rounded-lg text-xs font-bold hover:shadow-md hover:from-ocean-600 hover:to-ocean-700 transition-all transform active:scale-95"
                >
                  {t.explore.searchBtn}
                </button>
              </form>
            </div>
          )}

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            {!isAdmin ? (
              <>
                <Link to="/explore" className={`text-sm font-bold transition-all ${isActive('/explore') ? 'text-ocean-600 drop-shadow-sm' : 'text-gray-600 hover:text-ocean-600'}`}>
                  {t.nav.explore}
                </Link>
                <Link to="/videos" className={`text-sm font-bold transition-all ${isActive('/videos') ? 'text-ocean-600 drop-shadow-sm' : 'text-gray-600 hover:text-ocean-600'}`}>
                  {t.nav.video}
                </Link>
                <Link to="/eco-action" className={`text-sm font-bold transition-all ${isActive('/eco-action') ? 'text-ocean-600 drop-shadow-sm' : 'text-gray-600 hover:text-ocean-600'}`}>
                  {t.nav.ecoAction}
                </Link>

                <div className="h-6 w-px bg-gray-200"></div>

                <button 
                   onClick={toggleCart} 
                   className="relative p-2 text-gray-600 hover:text-ocean-600 transition-colors bg-gray-50 rounded-full hover:bg-ocean-50 group"
                   title="Keranjang Belanja"
                >
                   <ShoppingCart size={20} className="group-hover:scale-105 transition-transform" />
                   {itemCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-sm animate-pop">
                         {itemCount}
                      </span>
                   )}
                </button>

                <button 
                  onClick={toggleLanguage}
                  className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-ocean-600 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-all border border-transparent hover:border-gray-200 hover:shadow-sm"
                >
                  <Globe size={14} />
                  <span className="uppercase">{language}</span>
                </button>

                {currentUser ? (
                  <div className="flex items-center gap-3 ml-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100 shadow-sm">
                     <span className="text-sm font-bold text-gray-700">{currentUser.name}</span>
                     {currentUser.role === 'seller' && (
                        <Link to="/seller" className="text-xs bg-ocean-600 text-white px-2 py-1 rounded-md hover:bg-ocean-700 flex items-center gap-1 shadow-sm">
                            <LayoutDashboard size={12} /> Panel
                        </Link>
                     )}
                     <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors" title="Logout">
                       <LogOut size={18} />
                     </button>
                  </div>
                ) : (
                  <AppDownloadButton variant="primary" label={t.download.label} className="text-sm px-5 py-2 shadow-ocean-500/20" />
                )}
              </>
            ) : (
              // Admin Menu
              <div className="flex items-center gap-4">
                {currentUser?.role === 'super_admin' ? (
                    <Link to="/admin" className="text-sm font-medium text-ocean-600 bg-ocean-50 px-3 py-1 rounded-lg">{t.nav.dashboard}</Link>
                ) : (
                    <Link to="/seller" className="text-sm font-medium text-ocean-600 bg-ocean-50 px-3 py-1 rounded-lg">Seller Panel</Link>
                )}
                
                <button onClick={toggleLanguage} className="text-xs font-bold text-gray-500 uppercase border p-1 rounded">{language}</button>
                <button onClick={handleLogout} className="text-xs font-bold text-red-500 hover:bg-red-50 px-2 py-1 rounded flex items-center gap-1">
                   <LogOut size={14} /> {t.nav.logout}
                </button>
              </div>
            )}
          </div>

          {/* Mobile Actions (Icons only) */}
          <div className="flex md:hidden items-center gap-2 text-gray-600">
             <button 
                onClick={toggleCart}
                className="relative p-2 text-gray-600"
             >
                <ShoppingCart size={22} />
                {itemCount > 0 && (
                   <span className="absolute top-0 right-0 bg-red-500 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                      {itemCount}
                   </span>
                )}
             </button>
             {currentUser ? (
                <>
                   {currentUser.role === 'seller' && (
                        <Link to="/seller" className="p-2 text-ocean-600 bg-ocean-50 rounded-lg">
                            <LayoutDashboard size={20} />
                        </Link>
                   )}
                   <button onClick={handleLogout} className="p-2 hover:text-red-600">
                     <LogOut size={20} />
                   </button>
                </>
             ) : (
               <Link to="/login" className="p-2 hover:text-ocean-600 bg-gray-50 rounded-lg shadow-sm">
                  <User size={20} />
               </Link>
             )}
          </div>
        </div>
      </div>
    </nav>
  );
};