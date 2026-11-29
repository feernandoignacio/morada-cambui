import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type { UpdateStatus } from './updater';

// Funções que o painel pode chamar. No navegador isso não existe,
// e o painel usa o localStorage (veja src/lib/desktop.ts e src/lib/store.ts)
contextBridge.exposeInMainWorld('moradaApp', {
  platform: 'desktop',
  loadData: (): Promise<unknown> => ipcRenderer.invoke('data:load'),
  saveData: (data: unknown): Promise<void> =>
    ipcRenderer.invoke('data:save', data),
  getVersion: (): Promise<string> => ipcRenderer.invoke('app:version'),
  getUpdateStatus: (): Promise<UpdateStatus> =>
    ipcRenderer.invoke('update:get'),
  installUpdate: (): Promise<void> => ipcRenderer.invoke('update:install'),
  onUpdateStatus: (callback: (status: UpdateStatus) => void) => {
    const listener = (_event: IpcRendererEvent, status: UpdateStatus) =>
      callback(status);
    ipcRenderer.on('update:status', listener);
    return () => {
      ipcRenderer.removeListener('update:status', listener);
    };
  },
});
