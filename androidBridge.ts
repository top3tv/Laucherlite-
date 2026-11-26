import {
  DEFAULT_NETWORK_CONFIG,
  DEFAULT_PREVIEW_APPS,
  DEFAULT_SETTINGS,
  STREAMING_CATALOG,
} from '../data/launcherData';
import {
  CacheCleanResult,
  InstalledApp,
  LauncherSettings,
  NetworkConfig,
  StreamingCatalogItem,
} from '../types/launcher';

const SETTINGS_KEY = 'mx9_launcher_settings_v1';
const PREVIEW_APPS_KEY = 'mx9_launcher_preview_apps_v1';
const NETWORK_KEY = 'mx9_launcher_network_v1';

export function isAndroidWebView(): boolean {
  return typeof window !== 'undefined' && Boolean(window.AndroidBridge?.getInstalledApps);
}

export function loadLauncherSettings(): LauncherSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      pinnedPackages: Array.isArray(parsed.pinnedPackages)
        ? parsed.pinnedPackages
        : DEFAULT_SETTINGS.pinnedPackages,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveLauncherSettings(settings: LauncherSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors on restricted devices
  }
}

export function loadNetworkConfig(): NetworkConfig {
  try {
    const raw = localStorage.getItem(NETWORK_KEY);
    if (!raw) return DEFAULT_NETWORK_CONFIG;
    return { ...DEFAULT_NETWORK_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_NETWORK_CONFIG;
  }
}

export function saveNetworkConfig(config: NetworkConfig): void {
  try {
    localStorage.setItem(NETWORK_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

function enrichAppMetadata(app: InstalledApp): InstalledApp {
  const catalogMatch = STREAMING_CATALOG.find(
    (c) => c.packageName.toLowerCase() === app.packageName.toLowerCase()
  );
  if (catalogMatch) {
    return {
      ...app,
      colorHex: app.colorHex || catalogMatch.accentHex,
      shortTag: app.shortTag || catalogMatch.shortCode,
      category: catalogMatch.category === 'players' ? 'player' : 'streaming',
    };
  }
  const cleanName = (app.name || app.packageName || 'AP').trim();
  const initials = cleanName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'AP';

  return {
    ...app,
    colorHex: app.colorHex || (app.isSystem ? '#475569' : '#3B82F6'),
    shortTag: app.shortTag || initials.slice(0, 2),
    category: app.isSystem ? 'system' : 'utility',
  };
}

export function fetchInstalledApps(): { apps: InstalledApp[]; fromNative: boolean } {
  if (isAndroidWebView() && window.AndroidBridge?.getInstalledApps) {
    try {
      const raw = window.AndroidBridge.getInstalledApps();
      const parsed: InstalledApp[] = JSON.parse(raw || '[]');
      const enriched = parsed.map(enrichAppMetadata);
      enriched.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      return { apps: enriched, fromNative: true };
    } catch {
      return { apps: DEFAULT_PREVIEW_APPS.map(enrichAppMetadata), fromNative: false };
    }
  }

  try {
    const rawPreview = localStorage.getItem(PREVIEW_APPS_KEY);
    if (rawPreview) {
      const parsed: InstalledApp[] = JSON.parse(rawPreview);
      return {
        apps: parsed.map(enrichAppMetadata).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
        fromNative: false,
      };
    }
  } catch {
    // ignore
  }

  return {
    apps: DEFAULT_PREVIEW_APPS.map(enrichAppMetadata).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    fromNative: false,
  };
}

export function savePreviewApps(apps: InstalledApp[]): void {
  try {
    localStorage.setItem(PREVIEW_APPS_KEY, JSON.stringify(apps));
  } catch {
    // ignore
  }
}

export function launchAndroidApp(
  packageName: string,
  appName?: string
): { ok: boolean; message: string } {
  if (window.AndroidBridge?.launchApp) {
    try {
      const opened = window.AndroidBridge.launchApp(packageName);
      if (opened) {
        return { ok: true, message: `Abrindo ${appName || packageName}...` };
      }
      window.AndroidBridge.showMessage?.(`Não foi possível abrir ${appName || packageName}.`);
      return { ok: false, message: `Não foi possível abrir ${appName || packageName} nesta ROM.` };
    } catch {
      return { ok: false, message: 'Erro ao comunicar com AndroidBridge.' };
    }
  }
  return {
    ok: true,
    message: `Simulação Web: abrindo ${appName || packageName} (${packageName})`,
  };
}

export function openNativeSettings(
  target: 'system' | 'wifi' | 'network' | 'display' | 'memory' | 'appDetails',
  packageName?: string
): { ok: boolean; message: string } {
  const bridge = window.AndroidBridge;
  if (!bridge) {
    const labels: Record<typeof target, string> = {
      system: 'Configurações Gerais do Android',
      wifi: 'Configurações de Wi-Fi do Android',
      network: 'Configurações de Rede e Ethernet do Android',
      display: 'Configurações de Tela e Resolução 4K do Android',
      memory: 'Configurações de Aplicativos e Memória RAM do Android',
      appDetails: `Detalhes do app (${packageName})`,
    };
    return {
      ok: true,
      message: `Atalho nativo pronto para TV Box: ${labels[target]} (via AndroidBridge).`,
    };
  }

  try {
    let ok = false;
    if (target === 'system') ok = Boolean(bridge.openSystemSettings?.());
    else if (target === 'wifi') ok = Boolean(bridge.openWifiSettings?.() ?? bridge.openSystemSettings?.());
    else if (target === 'network') ok = Boolean(bridge.openNetworkSettings?.() ?? bridge.openSystemSettings?.());
    else if (target === 'display') ok = Boolean(bridge.openDisplaySettings?.() ?? bridge.openSystemSettings?.());
    else if (target === 'memory') ok = Boolean(bridge.openMemorySettings?.() ?? bridge.openSystemSettings?.());
    else if (target === 'appDetails' && packageName) {
      ok = Boolean(bridge.openAppDetails?.(packageName) ?? bridge.openMemorySettings?.());
    }

    if (!ok) {
      bridge.showMessage?.('Tela nativa não disponível nesta ROM.');
      return { ok: false, message: 'Esta tela de configuração não está disponível nesta ROM.' };
    }
    return { ok: true, message: 'Abrindo configuração nativa do sistema...' };
  } catch {
    return { ok: false, message: 'Falha ao abrir configurações do sistema.' };
  }
}

export function triggerNativeInstall(item: StreamingCatalogItem): {
  triggeredNative: boolean;
  message: string;
} {
  if (window.AndroidBridge?.installApp) {
    try {
      const ok = window.AndroidBridge.installApp(item.packageName, item.marketUrl);
      if (ok) {
        return {
          triggeredNative: true,
          message: `Abrindo instalador nativo para ${item.name}...`,
        };
      }
    } catch {
      // fallback below
    }
  }
  return {
    triggeredNative: false,
    message: `${item.name} adicionado aos seus aplicativos.`,
  };
}

export function triggerNativeUninstall(packageName: string, appName: string): {
  triggeredNative: boolean;
  message: string;
} {
  if (window.AndroidBridge?.uninstallApp) {
    try {
      const ok = window.AndroidBridge.uninstallApp(packageName);
      if (ok) {
        return {
          triggeredNative: true,
          message: `Solicitando desinstalação de ${appName} no Android...`,
        };
      }
    } catch {
      // fallback below
    }
  }
  return {
    triggeredNative: false,
    message: `${appName} removido da visualização do launcher.`,
  };
}

export async function triggerNativeCacheClean(): Promise<CacheCleanResult> {
  const bridge = window.AndroidBridge;

  // Clear browser CacheStorage entries if present to reduce WebView memory pressure
  if (typeof caches !== 'undefined') {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch {
      // ignore cache API restrictions
    }
  }

  if (bridge?.clearBackgroundCache) {
    try {
      const raw = bridge.clearBackgroundCache();
      const parsed = JSON.parse(raw || '{}');
      if (parsed.ok) {
        const killedCount = Number(parsed.killedCount || 0);
        const freedMb = Number(parsed.freedMb || 0);
        const availMb = parsed.availMb !== undefined ? Number(parsed.availMb) : undefined;
        const totalMb = parsed.totalMb !== undefined ? Number(parsed.totalMb) : undefined;
        const msg =
          freedMb > 0
            ? `Cache limpo: ${freedMb} MB liberados (${killedCount} processos encerrados).`
            : `Cache do launcher limpo e ${killedCount} apps em segundo plano encerrados.`;
        bridge.showMessage?.(msg);
        return {
          ok: true,
          fromNative: true,
          killedCount,
          freedMb,
          availMb,
          totalMb,
          message: msg,
        };
      }
    } catch {
      // fallback below
    }
  }

  // Fallback for older MainActivity builds without clearBackgroundCache
  if (bridge?.openMemorySettings) {
    const opened = bridge.openMemorySettings();
    if (opened) {
      return {
        ok: true,
        fromNative: true,
        killedCount: 0,
        freedMb: 0,
        message: 'Abrindo gerenciamento de memória do Android para encerrar apps.',
      };
    }
  }

  // Web preview simulation for 1GB RAM MX9 Pro
  await new Promise((resolve) => setTimeout(resolve, 420));
  return {
    ok: true,
    fromNative: false,
    killedCount: 4,
    freedMb: 142,
    availMb: 564,
    totalMb: 1024,
    message: 'Cache limpo (simulação): 142 MB liberados e 4 processos em segundo plano encerrados.',
  };
}
