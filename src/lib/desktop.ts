'use client';

// Ponte com o app de desktop (Electron). No navegador ela não existe.
export type UpdateStatus =
  | { state: 'idle' }
  | { state: 'downloading'; version: string }
  | { state: 'ready'; version: string };

export type DesktopApi = {
  platform: 'desktop';
  loadData: () => Promise<unknown>;
  saveData: (data: unknown) => Promise<void>;
  getVersion: () => Promise<string>;
  getUpdateStatus: () => Promise<UpdateStatus>;
  installUpdate: () => Promise<void>;
  onUpdateStatus: (callback: (status: UpdateStatus) => void) => () => void;
};

declare global {
  interface Window {
    moradaApp?: DesktopApi;
  }
}

export function desktopApi(): DesktopApi | null {
  return typeof window !== 'undefined' && window.moradaApp
    ? window.moradaApp
    : null;
}
