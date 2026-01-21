import React, { useState } from 'react';
import { Smartphone, Download, QrCode, X } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { getDeviceType } from '../utils/platform';
import { useLanguage } from '../context/LanguageContext';

interface AppDownloadButtonProps {
  variant?: 'primary' | 'outline' | 'white';
  className?: string;
  label?: string;
}

export const AppDownloadButton: React.FC<AppDownloadButtonProps> = ({ 
  variant = 'primary', 
  className = '',
  label
}) => {
  const { config } = useAppSettings();
  const { t } = useLanguage();
  const [showModal, setShowModal] = useState(false);
  
  // Use prop label if provided, otherwise default to context translation
  const displayLabel = label || t.download.label;

  const handleClick = () => {
    const device = getDeviceType();

    if (device === 'android') {
      // Prioritize Play Store, fallback to APK if enabled
      if (config.androidUrl) {
        window.location.href = config.androidUrl;
      } else if (config.isApkEnabled) {
        window.location.href = config.apkUrl;
      }
    } else if (device === 'ios') {
      if (config.iosUrl) {
        window.location.href = config.iosUrl;
      } else {
        alert(t.download.comingSoon);
      }
    } else {
      // Desktop: Show QR Code Modal
      setShowModal(true);
    }
  };

  const baseClasses = "flex items-center gap-2 px-4 py-2.5 rounded-full font-medium transition-all duration-300 transform active:scale-95";
  const variants = {
    primary: "bg-mangrove-600 hover:bg-mangrove-700 text-white shadow-lg shadow-mangrove-600/30",
    outline: "border-2 border-mangrove-600 text-mangrove-600 hover:bg-mangrove-50",
    white: "bg-white text-ocean-900 hover:bg-gray-100 shadow-lg"
  };

  return (
    <>
      <button 
        onClick={handleClick}
        className={`${baseClasses} ${variants[variant]} ${className}`}
      >
        <Smartphone size={18} />
        <span>{displayLabel}</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full relative shadow-2xl animate-fade-in">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
            
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-ocean-100 text-ocean-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <QrCode size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{t.download.modalTitle}</h3>
              <p className="text-gray-600">{t.download.scan}</p>
            </div>

            <div className="bg-gray-100 p-6 rounded-xl flex items-center justify-center mb-6">
              {/* Placeholder for real dynamic QR Code */}
              <img 
                src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://ayosea.com/download" 
                alt="Download QR Code" 
                className="w-40 h-40 mix-blend-multiply"
              />
            </div>

            <div className="space-y-3">
              <a href={config.androidUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-3 w-full py-3 border rounded-xl hover:bg-gray-50 transition-colors">
                 <img src="https://cdn-icons-png.flaticon.com/512/888/888857.png" alt="Play Store" className="w-6 h-6"/>
                 <span className="font-medium text-gray-700">Google Play</span>
              </a>
              <a href={config.iosUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-3 w-full py-3 border rounded-xl hover:bg-gray-50 transition-colors">
                 <img src="https://cdn-icons-png.flaticon.com/512/888/888841.png" alt="App Store" className="w-6 h-6"/>
                 <span className="font-medium text-gray-700">App Store</span>
              </a>
              {config.isApkEnabled && (
                 <a href={config.apkUrl} className="flex items-center justify-center gap-2 w-full py-2 text-sm text-gray-500 hover:text-ocean-600">
                    <Download size={14} />
                    <span>{t.download.apk}</span>
                 </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};