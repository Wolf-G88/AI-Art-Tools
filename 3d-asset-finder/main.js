const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

class AssetFinderApp {
    constructor() {
        this.mainWindow = null;
        this.downloadManager = null;
        this.initializeApp();
    }

    initializeApp() {
        app.whenReady().then(() => {
            this.createMainWindow();
            this.setupIpcHandlers();
        });

        app.on('window-all-closed', () => {
            if (process.platform !== 'darwin') {
                app.quit();
            }
        });

        app.on('activate', () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                this.createMainWindow();
            }
        });
    }

    createMainWindow() {
        this.mainWindow = new BrowserWindow({
            width: 1400,
            height: 900,
            minWidth: 1000,
            minHeight: 700,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
                preload: path.join(__dirname, 'preload.js')
            },
            icon: path.join(__dirname, 'assets', 'wolf-king-256.ico'),
            title: '3D Asset AI Finder - Wolf Clan',
            show: false
        });

        this.mainWindow.loadFile('renderer/index.html');

        this.mainWindow.once('ready-to-show', () => {
            this.mainWindow.show();
        });

        // Development tools
        if (process.env.NODE_ENV === 'development') {
            this.mainWindow.webContents.openDevTools();
        }
    }

    setupIpcHandlers() {
        // Settings handlers
        ipcMain.handle('get-settings', () => {
            return this.loadSettings();
        });

        ipcMain.handle('save-settings', (event, settings) => {
            return this.saveSettings(settings);
        });

        ipcMain.handle('select-download-folder', async () => {
            const result = await dialog.showOpenDialog(this.mainWindow, {
                properties: ['openDirectory']
            });
            
            if (!result.canceled && result.filePaths.length > 0) {
                return result.filePaths[0];
            }
            return null;
        });

        // Search and download handlers
        ipcMain.handle('search-assets', async (event, query, filters) => {
            const AssetSearcher = require('./src/assetSearcher');
            const searcher = new AssetSearcher();
            return await searcher.search(query, filters);
        });

        ipcMain.handle('download-asset', async (event, assetData) => {
            const DownloadManager = require('./src/downloadManager');
            if (!this.downloadManager) {
                this.downloadManager = new DownloadManager();
            }
            return await this.downloadManager.startDownload(assetData);
        });

        ipcMain.handle('get-download-progress', () => {
            if (this.downloadManager) {
                return this.downloadManager.getProgress();
            }
            return [];
        });

        ipcMain.handle('open-external', (event, url) => {
            const { shell } = require('electron');
            shell.openExternal(url);
        });
    }

    loadSettings() {
        const settingsPath = path.join(__dirname, 'config', 'settings.json');
        try {
            if (fs.existsSync(settingsPath)) {
                return JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
        
        // Default settings
        return {
            downloadPath: path.join(require('os').homedir(), 'Downloads', '3D-Assets'),
            preferredFormats: ['fbx', 'obj', 'blend'],
            maxConcurrentDownloads: 3,
            autoCreateFolders: true,
            enablePreview: true,
            aiProvider: 'openai', // or 'local' for offline AI
            apiKey: ''
        };
    }

    saveSettings(settings) {
        const configDir = path.join(__dirname, 'config');
        const settingsPath = path.join(configDir, 'settings.json');
        
        try {
            if (!fs.existsSync(configDir)) {
                fs.mkdirSync(configDir, { recursive: true });
            }
            fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
            return true;
        } catch (error) {
            console.error('Error saving settings:', error);
            return false;
        }
    }
}

new AssetFinderApp();
