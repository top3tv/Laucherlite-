export type NavTab = 'home' | 'streaming' | 'apps' | 'network' | 'customize';

export type PerformanceMode = 'ultra-light' | 'standard';

export type WallpaperPreset = 'oled-black' | 'google-slate' | 'cinema-warm' | 'midnight-indigo';

export type AccentPreset = 'google-blue' | 'pure-white' | 'emerald' | 'amber';

export type GridDensity = '5' | '6';

export interface InstalledApp {
  name: string;
  packageName: string;
  isSystem: boolean;
  icon?: string;
  category?: 'streaming' | 'player' | 'utility' | 'system';
  colorHex?: string;
  shortTag?: string;
}

export interface StreamingCatalogItem {
  id: string;
  name: string;
  packageName: string;
  category: 'movies' | 'live' | 'players';
  categoryLabel: string;
  sizeMb: string;
  videoSupport: string;
  ramNote: string;
  description: string;
  marketUrl: string;
  accentHex: string;
  shortCode: string;
  recommendedFor1GB: boolean;
}

export interface LauncherSettings {
  performanceMode: PerformanceMode;
  wallpaper: WallpaperPreset;
  accent: AccentPreset;
  showHero: boolean;
  showSystemRow: boolean;
  showClock24h: boolean;
  hideSystemApps: boolean;
  gridDensity: GridDensity;
  pinnedPackages: string[];
  boxLabel: string;
}

export interface WifiNetwork {
  ssid: string;
  signal: number; // 1 to 4
  secured: boolean;
  band: '2.4 GHz' | '5 GHz';
  connected?: boolean;
}

export interface NetworkConfig {
  mode: 'wifi' | 'ethernet';
  connectedSsid: string;
  ipMode: 'dhcp' | 'static';
  ipAddress: string;
  gateway: string;
  dnsPreset: 'auto' | 'cloudflare' | 'google' | 'adguard';
  customDns: string;
}

export interface CacheCleanResult {
  ok: boolean;
  fromNative: boolean;
  killedCount: number;
  freedMb: number;
  availMb?: number;
  totalMb?: number;
  message: string;
}

export interface AndroidBridgeInterface {
  getInstalledApps?: () => string;
  launchApp?: (packageName: string) => boolean;
  openSystemSettings?: () => boolean;
  openMemorySettings?: () => boolean;
  openWifiSettings?: () => boolean;
  openNetworkSettings?: () => boolean;
  openDisplaySettings?: () => boolean;
  openAppDetails?: (packageName: string) => boolean;
  installApp?: (packageName: string, marketUrl: string) => boolean;
  uninstallApp?: (packageName: string) => boolean;
  clearBackgroundCache?: () => string;
  showMessage?: (message: string) => void;
}

declare global {
  interface Window {
    AndroidBridge?: AndroidBridgeInterface;
    handleBack?: () => void;
    refreshDeviceApps?: () => void;
  }
}
