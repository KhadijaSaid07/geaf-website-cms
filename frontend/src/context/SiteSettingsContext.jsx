import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const DEFAULT_SETTINGS = {
  organization_name: 'Green Energy Access Foundation (GEAF)',
  slogan: 'Powering Communities, Protecting Nature.',
  location: 'Bububu, Zanzibar, Tanzania',
  email: 'greenenergyaccessfoundation@gmail.com',
  whatsapp: '+255 622 303 897',
  instagram: '@greenenergyaccessfoundation',
  google_maps_embed_url: '',
  google_maps_confirmed: false,
  impact_verified: false,
  impact_summary:
    'Verified community impact figures will be published here once officially confirmed by GEAF.',
  impact_metrics: [],
};

const SiteSettingsContext = createContext(DEFAULT_SETTINGS);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    api
      .get('/cms/public/settings/', { skipAuth: true })
      .then((res) => {
        if (active && res.data) {
          setSettings({ ...DEFAULT_SETTINGS, ...res.data });
        }
      })
      .catch(() => {
        // Keep verified fallback org details if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export const useSiteSettings = () => useContext(SiteSettingsContext);
