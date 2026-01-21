import React from 'react';
import { Link } from 'react-router-dom';
import { Anchor, Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { AppDownloadButton } from './AppDownloadButton';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-white text-ocean-900 p-1.5 rounded-lg">
                <Anchor size={20} />
              </div>
              <span className="text-xl font-bold">AYOSEA</span>
            </Link>
            <p className="text-slate-400 leading-relaxed">
              {t.footer.desc}
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Instagram size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Facebook size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Twitter size={20} /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6">{t.nav.explore}</h4>
            <ul className="space-y-4">
              <li><Link to="/explore" className="text-slate-400 hover:text-ocean-400 transition-colors">{t.explore.tabs.beaches} & {t.explore.tabs.rivers}</Link></li>
              <li><Link to="/explore" className="text-slate-400 hover:text-ocean-400 transition-colors">{t.eco.mangrove}</Link></li>
              <li><Link to="/explore" className="text-slate-400 hover:text-ocean-400 transition-colors">{t.explore.tabs.activities}</Link></li>
              <li><Link to="/eco-action" className="text-slate-400 hover:text-ocean-400 transition-colors">{t.nav.ecoAction}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-6">{t.footer.contact}</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-slate-400">
                <MapPin size={20} className="shrink-0 text-ocean-500" />
                <span>Malang Selatan, East Java, Indonesia</span>
              </li>
              <li className="flex items-center gap-3 text-slate-400">
                <Mail size={20} className="text-ocean-500" />
                <span>hello@ayosea.com</span>
              </li>
              <li className="flex items-center gap-3 text-slate-400">
                <Phone size={20} className="text-ocean-500" />
                <span>+62 812-3456-7890</span>
              </li>
            </ul>
          </div>

          {/* App CTA */}
          <div>
            <h4 className="text-lg font-semibold mb-6">{t.footer.getApp}</h4>
            <p className="text-slate-400 mb-6">{t.footer.appDesc}</p>
            <AppDownloadButton variant="primary" label={t.download.label} className="w-full justify-center" />
            <div className="mt-6">
                {/* Specific link for admin login */}
                <Link to="/admin/login" className="text-xs text-slate-700 hover:text-slate-600">{t.footer.admin}</Link>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} AYOSEA. {t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
};