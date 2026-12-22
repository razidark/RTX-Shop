import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const DEFAULT_SETTINGS = {
  name: 'RTX Shop',
  tagline: 'Hardware, Periféricos & PCs Gamer de Alta Performance',
  logoUrl: '',
  primaryColor: '#00f0ff',
  accentColor: '#7c3aed',
  defaultTheme: 'dark',
  announcementText: '',
  heroTitle: 'Monte seu Setup dos Sonhos',
  heroSubtitle: 'As melhores GPUs, processadores e periféricos com envio rápido.',
  freeShippingThreshold: 499.9,
  flatShippingRate: 29.9,
  pixDiscountPercent: 5,
  contactEmail: 'contato@rtxshop.com.br',
  supportPhone: '+55 (15) 99631-8363',
  instagramUrl: '',
};

const StoreContext = createContext({
  storeSettings: DEFAULT_SETTINGS,
  refreshStoreSettings: async () => {},
});

function hexToRgba(hex, alpha) {
  const clean = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(0, 240, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyStoreCssVariables(settings) {
  const root = document.documentElement;
  if (settings.primaryColor) {
    root.style.setProperty('--primary-color', settings.primaryColor);
    root.style.setProperty('--primary-hover', settings.primaryColor);
    root.style.setProperty('--primary-glow', hexToRgba(settings.primaryColor, 0.4));
    root.style.setProperty('--border-glow', hexToRgba(settings.primaryColor, 0.2));
  }
  if (settings.accentColor) {
    root.style.setProperty('--secondary-color', settings.accentColor);
    root.style.setProperty('--accent-color', settings.accentColor);
  }
  if (settings.name) {
    document.title = `${settings.name} — ${settings.tagline || 'Store'}`;
  }
}

export function StoreProvider({ children }) {
  const [storeSettings, setStoreSettings] = useState(DEFAULT_SETTINGS);

  const refreshStoreSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/store/settings');
      if (res.ok) {
        const data = await res.json();
        const merged = { ...DEFAULT_SETTINGS, ...data };
        setStoreSettings(merged);
        applyStoreCssVariables(merged);
      }
    } catch {
      applyStoreCssVariables(DEFAULT_SETTINGS);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/store/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const merged = { ...DEFAULT_SETTINGS, ...data };
        setStoreSettings(merged);
        applyStoreCssVariables(merged);
      })
      .catch(() => {
        if (active) applyStoreCssVariables(DEFAULT_SETTINGS);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <StoreContext.Provider value={{ storeSettings, refreshStoreSettings }}>
      {children}
    </StoreContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  return useContext(StoreContext);
}
