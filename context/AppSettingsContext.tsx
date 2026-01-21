import React, { createContext, useContext, useState, ReactNode, PropsWithChildren } from 'react';
import { AppConfig } from '../types';

interface AppSettingsContextType {
  config: AppConfig;
  updateConfig: (newConfig: Partial<AppConfig>) => void;
}

const defaultSettings: AppConfig = {
  androidUrl: "https://play.google.com/store/apps/details?id=com.ayosea.app",
  iosUrl: "https://apps.apple.com/id/app/ayosea/id123456789",
  apkUrl: "https://ayosea.com/downloads/ayosea-v1.0.apk",
  isApkEnabled: true,
  version: "1.0.2",
  whatsappNumber: "6281234567890" // Default dummy number
};

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export const AppSettingsProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [config, setConfig] = useState<AppConfig>(defaultSettings);

  const updateConfig = (newConfig: Partial<AppConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  return (
    <AppSettingsContext.Provider value={{ config, updateConfig }}>
      {children}
    </AppSettingsContext.Provider>
  );
};

export const useAppSettings = () => {
  const context = useContext(AppSettingsContext);
  if (!context) {
    throw new Error('useAppSettings must be used within an AppSettingsProvider');
  }
  return context;
};