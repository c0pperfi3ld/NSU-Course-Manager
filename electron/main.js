const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { Worker } = require('worker_threads');

let mainWindow;
let backupWorker = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    backgroundColor: '#07070a',
    show: false,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#07070a',
      symbolColor: '#999',
      height: 36
    },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  const isDev = !app.isPackaged && process.env.NODE_ENV !== 'production';
  
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Paths
const userDataPath = app.getPath('userData');
const dataFilePath = path.join(userDataPath, 'app-data.json');
const settingsFilePath = path.join(userDataPath, 'settings.json');

// IPC Handlers
ipcMain.handle('get-user-data-path', () => userDataPath);

ipcMain.handle('save-data', async (event, data) => {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
    // Also send to backup worker so it has latest data
    if (backupWorker) {
      backupWorker.postMessage({ type: 'update-data', data });
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('load-data', async () => {
  try {
    if (fs.existsSync(dataFilePath)) {
      const data = fs.readFileSync(dataFilePath, 'utf8');
      return { success: true, data: JSON.parse(data) };
    }
    return { success: true, data: null };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('save-settings', async (event, settings) => {
  try {
    fs.writeFileSync(settingsFilePath, JSON.stringify(settings, null, 2));
    manageBackupWorker(settings);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('load-settings', async () => {
  try {
    if (fs.existsSync(settingsFilePath)) {
      const settingsRaw = fs.readFileSync(settingsFilePath, 'utf8');
      const settings = JSON.parse(settingsRaw);
      manageBackupWorker(settings);
      return { success: true, data: settings };
    }
    return { success: true, data: null };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

function manageBackupWorker(settings) {
  const intervalSeconds = settings?.backupIntervalSeconds || 60;
  
  if (backupWorker) {
    backupWorker.postMessage({ type: 'stop' });
    backupWorker.terminate();
    backupWorker = null;
  }

  if (intervalSeconds > 0) {
    backupWorker = new Worker(path.join(__dirname, 'backup-worker.js'));
    
    backupWorker.on('message', (msg) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('backup-status', msg);
      }
    });

    backupWorker.on('error', (err) => {
      console.error('Backup worker error:', err);
    });

    // Load existing data to seed the worker
    try {
      if (fs.existsSync(dataFilePath)) {
        const existingData = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
        backupWorker.postMessage({ type: 'update-data', data: existingData });
      }
    } catch (e) {
      // Ignore read errors
    }

    backupWorker.postMessage({
      type: 'start',
      interval: intervalSeconds,
      filePath: path.join(userDataPath, 'backup-data.json')
    });
  }
}

