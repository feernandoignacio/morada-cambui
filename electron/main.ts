import { app, BrowserWindow, ipcMain, net, protocol, shell } from 'electron';
import { stat } from 'fs/promises';
import { join, normalize, sep } from 'path';
import { pathToFileURL } from 'url';
import { loadData, saveData } from './storage';
import { getUpdateStatus, installUpdate, setupUpdater } from './updater';

// O painel é a pasta out/ gerada pelo "next build". O app abre essas páginas
// por um endereço próprio (app://painel/...), como se fosse um site, sem internet.
const SCHEME = 'app';
const ROOT = join(__dirname, '..', 'out');
const ICON = join(__dirname, '..', 'electron', 'icon.png');
const START_URL = `${SCHEME}://painel/painel/`;

protocol.registerSchemesAsPrivileged([
  {
    scheme: SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

let mainWindow: BrowserWindow | null = null;

async function isFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

// Acha o arquivo da página: /painel/vendas/ vira out/painel/vendas/index.html
async function resolveFile(pathname: string): Promise<string | null> {
  const clean = normalize(join(ROOT, decodeURIComponent(pathname)));
  if (clean !== ROOT && !clean.startsWith(ROOT + sep)) return null;
  for (const candidate of [clean, join(clean, 'index.html'), `${clean}.html`]) {
    if (await isFile(candidate)) return candidate;
  }
  return null;
}

function serveApp(): void {
  protocol.handle(SCHEME, async (request) => {
    const { pathname } = new URL(request.url);
    const file = await resolveFile(pathname);
    if (file) return net.fetch(pathToFileURL(file).toString());
    const notFound = await net.fetch(
      pathToFileURL(join(ROOT, '404.html')).toString(),
    );
    return new Response(notFound.body, {
      status: 404,
      headers: { 'content-type': 'text/html' },
    });
  });
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1100,
    minHeight: 680,
    title: 'Painel Morada Cambuí',
    backgroundColor: '#f5ede0',
    show: false,
    autoHideMenuBar: true,
    icon: ICON,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow?.show());

  // Links externos abrem no navegador, não dentro do app
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // F12 abre as ferramentas do desenvolvedor, para quem estiver testando
  mainWindow.webContents.on('before-input-event', (_event, input) => {
    if (input.type === 'keyDown' && input.key === 'F12') {
      mainWindow?.webContents.toggleDevTools();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.loadURL(START_URL);
}

function showWindow(): void {
  if (!mainWindow) return createWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

// Só deixa abrir um painel por vez. Se abrir de novo, mostra o que já está aberto
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => showWindow());

  app.whenReady().then(() => {
    app.setAppUserModelId('com.rignstudio.moradacambui');
    serveApp();

    // Ponte entre o painel e o arquivo de dados
    ipcMain.handle('data:load', () => loadData());
    ipcMain.handle('data:save', (_event, data: unknown) => saveData(data));
    ipcMain.handle('app:version', () => app.getVersion());
    ipcMain.handle('update:get', () => getUpdateStatus());
    ipcMain.handle('update:install', () => installUpdate());

    createWindow();
    setupUpdater(() => mainWindow, ICON);

    app.on('activate', () => showWindow());
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
