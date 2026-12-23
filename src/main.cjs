const { app, BrowserWindow, dialog, shell, session } = require('electron');

const STUDIO_URL = 'https://www.tiktok.com/tiktokstudio';
const SESSION_PARTITION = 'persist:tiktok-studio';
const TRUSTED_HOSTS = new Set([
  'accounts.google.com',
  'appleid.apple.com',
  'www.facebook.com',
  'login.live.com',
]);

let mainWindow;

function isTrustedHost(hostname) {
  const host = hostname.toLowerCase();
  return host === 'tiktok.com' || host.endsWith('.tiktok.com') || TRUSTED_HOSTS.has(host);
}

function isTrustedUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && isTrustedHost(url.hostname);
  } catch {
    return false;
  }
}

function openOutsideApp(value) {
  if (/^https?:\/\//i.test(value) || /^mailto:/i.test(value)) {
    shell.openExternal(value).catch(() => {});
  }
}

function installNavigationPolicy(contents) {
  contents.on('will-navigate', (event, url) => {
    if (!isTrustedUrl(url)) {
      event.preventDefault();
      openOutsideApp(url);
    }
  });

  contents.setWindowOpenHandler(({ url }) => {
    if (isTrustedUrl(url)) {
      return { action: 'allow' };
    }

    openOutsideApp(url);
    return { action: 'deny' };
  });
}

function configurePermissions(studioSession) {
  studioSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    const origin = details.requestingUrl || contents.getURL();
    if (permission !== 'media' || !isTrustedUrl(origin)) {
      callback(false);
      return;
    }

    const owner = BrowserWindow.fromWebContents(contents);
    dialog.showMessageBox(owner || mainWindow, {
      type: 'question',
      title: 'Camera and microphone access',
      message: 'Allow TikTok Studio to use your camera or microphone?',
      detail: 'Only approve this if you started a feature that needs these devices.',
      buttons: ['Allow', 'Block'],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    }).then(({ response }) => callback(response === 0)).catch(() => callback(false));
  });
}

function createWindow() {
  const studioSession = session.fromPartition(SESSION_PARTITION);
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 980,
    minHeight: 650,
    title: 'TikTok Studio',
    backgroundColor: '#101014',
    autoHideMenuBar: true,
    webPreferences: {
      partition: SESSION_PARTITION,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      spellcheck: true,
    },
  });

  installNavigationPolicy(mainWindow.webContents);
  configurePermissions(studioSession);

  mainWindow.on('closed', () => {
    mainWindow = undefined;
  });

  mainWindow.loadURL(STUDIO_URL);
}

const hasSingleInstance = app.requestSingleInstanceLock();
if (!hasSingleInstance) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    app.setName('TikTok Studio');
    app.setAppUserModelId('io.github.tiktok-studio-linux.desktop');
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
