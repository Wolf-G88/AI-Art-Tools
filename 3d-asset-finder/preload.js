const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // Settings API
    getSettings: () => ipcRenderer.invoke('get-settings'),
    saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
    selectDownloadFolder: () => ipcRenderer.invoke('select-download-folder'),

    // Asset search API
    searchAssets: (query, filters) => ipcRenderer.invoke('search-assets', query, filters),
    downloadAsset: (assetData) => ipcRenderer.invoke('download-asset', assetData),
    getDownloadProgress: () => ipcRenderer.invoke('get-download-progress'),

    // File system API
    openExternal: (url) => ipcRenderer.invoke('open-external', url),

    // Event listeners for real-time updates
    onDownloadProgress: (callback) => {
        ipcRenderer.on('download-progress', (event, data) => callback(data));
    },
    onDownloadComplete: (callback) => {
        ipcRenderer.on('download-complete', (event, data) => callback(data));
    },
    onDownloadError: (callback) => {
        ipcRenderer.on('download-error', (event, data) => callback(data));
    },

    // Remove listeners
    removeAllListeners: (channel) => {
        ipcRenderer.removeAllListeners(channel);
    }
});
