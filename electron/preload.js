const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  saveData: (data) => ipcRenderer.invoke('save-data', data),
  loadData: () => ipcRenderer.invoke('load-data'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  loadSettings: () => ipcRenderer.invoke('load-settings'),
  getUserDataPath: () => ipcRenderer.invoke('get-user-data-path'),
  onBackupStatus: (callback) => ipcRenderer.on('backup-status', (event, value) => callback(value))
});
