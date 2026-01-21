
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Sprout, User, Film } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const BottomNav: React.FC = () => {
  const { t } = useLanguage();

  const navItems = [
    { to: "/", icon: Home, label: t.nav.home },
    { to: "/explore", icon: Compass, label: t.nav.explore },
    { to: "/videos", icon: Film, label: t.nav.video },
    { to: "/eco-action", icon: Sprout, label: t.nav.ecoAction },
    { to: "/login", icon: User, label: t.nav.account },
  ];

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-50">
      <div className="bg-white/90 backdrop-blur-xl border border-white/40 shadow-2xl shadow-slate-300/50 rounded-2xl pb-safe">
        <div className="flex justify-between items-center px-2 h-16">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 transition-all duration-300 w-1/5 relative ${
                  isActive ? 'text-ocean-600 -translate-y-1' : 'text-slate-400 hover:text-slate-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-ocean-50 shadow-sm' : ''}`}>
                    <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  <span className={`text-[10px] font-medium truncate w-full text-center ${isActive ? 'font-bold' : ''}`}>
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="absolute -bottom-1 w-1 h-1 bg-ocean-600 rounded-full"></span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
};
