const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const { EventEmitter } = require('events');

class DownloadManager extends EventEmitter {
    constructor() {
        super();
        this.activeDownloads = new Map();
        this.downloadQueue = [];
        this.maxConcurrentDownloads = 3;
        this.settings = this.loadSettings();
        this.setupEventHandlers();
    }

    loadSettings() {
        try {
            const settingsPath = path.join(__dirname, '..', 'config', 'settings.json');
            if (fs.existsSync(settingsPath)) {
                return JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
        
        return {
            downloadPath: path.join(require('os').homedir(), 'Downloads', '3D-Assets'),
            maxConcurrentDownloads: 3,
            autoCreateFolders: true,
            preferredFormats: ['fbx', 'obj', 'blend']
        };
    }

    setupEventHandlers() {
        // Listen for settings updates
        this.on('settings-updated', (newSettings) => {
            this.settings = newSettings;
            this.maxConcurrentDownloads = newSettings.maxConcurrentDownloads || 3;
        });
    }

    async startDownload(assetData) {
        const downloadId = uuidv4();
        
        const downloadInfo = {
            id: downloadId,
            asset: assetData,
            status: 'queued',
            progress: 0,
            speed: 0,
            startTime: Date.now(),
            filePath: null,
            totalSize: 0,
            downloadedSize: 0
        };

        this.downloadQueue.push(downloadInfo);
        this.processQueue();
        
        return downloadId;
    }

    async processQueue() {
        // Start downloads up to the maximum concurrent limit
        while (this.activeDownloads.size < this.maxConcurrentDownloads && this.downloadQueue.length > 0) {
            const downloadInfo = this.downloadQueue.shift();
            this.activeDownloads.set(downloadInfo.id, downloadInfo);
            this.executeDownload(downloadInfo);
        }
    }

    async executeDownload(downloadInfo) {
        try {
            downloadInfo.status = 'starting';
            this.emitProgress(downloadInfo);

            // Determine the actual download URL and file info
            const fileInfo = await this.resolveDownloadUrl(downloadInfo.asset);
            
            if (!fileInfo.downloadUrl) {
                throw new Error('Could not resolve download URL');
            }

            downloadInfo.status = 'downloading';
            downloadInfo.totalSize = fileInfo.fileSize || 0;
            
            // Create download directory
            const downloadDir = await this.createDownloadDirectory(downloadInfo.asset);
            const fileName = this.generateFileName(downloadInfo.asset, fileInfo);
            const filePath = path.join(downloadDir, fileName);
            
            downloadInfo.filePath = filePath;

            // Start the actual download
            await this.downloadFile(fileInfo.downloadUrl, filePath, downloadInfo);
            
            // Mark as complete
            downloadInfo.status = 'complete';
            downloadInfo.progress = 100;
            this.emitComplete(downloadInfo);
            
        } catch (error) {
            console.error(`Download failed for ${downloadInfo.asset.title}:`, error);
            downloadInfo.status = 'error';
            downloadInfo.error = error.message;
            this.emitError(downloadInfo);
        } finally {
            // Remove from active downloads and process queue
            this.activeDownloads.delete(downloadInfo.id);
            this.processQueue();
        }
    }

    async resolveDownloadUrl(asset) {
        try {
            // Different sources need different URL resolution strategies
            switch (asset.source) {
                case 'Poly Haven':
                    return await this.resolvePolyHavenUrl(asset);
                case 'Sketchfab':
                    return await this.resolveSketchfabUrl(asset);
                case 'Free3D':
                    return await this.resolveFree3DUrl(asset);
                case 'TurboSquid Free':
                    return await this.resolveTurboSquidUrl(asset);
                case 'BlendSwap':
                    return await this.resolveBlendSwapUrl(asset);
                default:
                    return {
                        downloadUrl: asset.downloadUrl,
                        fileName: `${asset.title}.${asset.format}`,
                        fileSize: null
                    };
            }
        } catch (error) {
            console.error('URL resolution failed:', error);
            throw new Error(`Failed to resolve download URL: ${error.message}`);
        }
    }

    async resolvePolyHavenUrl(asset) {
        try {
            // Get available formats from Poly Haven API
            const assetId = asset.id.replace('polyhaven-', '');
            const apiUrl = `https://polyhaven.com/api/v1/files/${assetId}`;
            const response = await axios.get(apiUrl);
            
            // Find the preferred format
            const formats = response.data;
            let selectedFormat = null;
            
            for (const preferredFormat of this.settings.preferredFormats) {
                if (formats[preferredFormat]) {
                    selectedFormat = { format: preferredFormat, data: formats[preferredFormat] };
                    break;
                }
            }
            
            if (!selectedFormat) {
                // Fallback to any available format
                const availableFormats = Object.keys(formats);
                if (availableFormats.length > 0) {
                    const format = availableFormats[0];
                    selectedFormat = { format, data: formats[format] };
                }
            }
            
            if (!selectedFormat) {
                throw new Error('No suitable format found');
            }
            
            // Get the download URL for the selected format
            const formatData = selectedFormat.data;
            const resolutions = Object.keys(formatData);
            const resolution = resolutions[0]; // Use first available resolution
            
            return {
                downloadUrl: formatData[resolution].url,
                fileName: `${asset.title}.${selectedFormat.format}`,
                fileSize: formatData[resolution].size
            };
            
        } catch (error) {
            throw new Error(`Poly Haven URL resolution failed: ${error.message}`);
        }
    }

    async resolveSketchfabUrl(asset) {
        // Sketchfab requires authentication for downloads
        // For now, return the page URL for manual download
        return {
            downloadUrl: asset.sourceUrl,
            fileName: `${asset.title}.zip`,
            fileSize: null,
            requiresManualDownload: true
        };
    }

    async resolveFree3DUrl(asset) {
        try {
            // Scrape the asset page to find the actual download link
            const response = await axios.get(asset.downloadUrl);
            const cheerio = require('cheerio');
            const $ = cheerio.load(response.data);
            
            const downloadButton = $('.download-btn, .btn-download, a[href*="download"]').first();
            let downloadUrl = downloadButton.attr('href');
            
            if (downloadUrl && !downloadUrl.startsWith('http')) {
                downloadUrl = `https://free3d.com${downloadUrl}`;
            }
            
            return {
                downloadUrl: downloadUrl || asset.downloadUrl,
                fileName: `${asset.title}.${asset.format}`,
                fileSize: null
            };
        } catch (error) {
            throw new Error(`Free3D URL resolution failed: ${error.message}`);
        }
    }

    async resolveTurboSquidUrl(asset) {
        // TurboSquid free downloads typically require account registration
        return {
            downloadUrl: asset.sourceUrl,
            fileName: `${asset.title}.zip`,
            fileSize: null,
            requiresManualDownload: true
        };
    }

    async resolveBlendSwapUrl(asset) {
        try {
            // BlendSwap direct download links
            const response = await axios.get(asset.downloadUrl);
            const cheerio = require('cheerio');
            const $ = cheerio.load(response.data);
            
            const downloadLink = $('a[href*=".blend"]').first().attr('href');
            
            return {
                downloadUrl: downloadLink || asset.downloadUrl,
                fileName: `${asset.title}.blend`,
                fileSize: null
            };
        } catch (error) {
            throw new Error(`BlendSwap URL resolution failed: ${error.message}`);
        }
    }

    async createDownloadDirectory(asset) {
        let downloadDir = this.settings.downloadPath;
        
        // Create category subdirectory if enabled
        if (this.settings.autoCreateFolders && asset.category) {
            downloadDir = path.join(downloadDir, asset.category);
        }
        
        // Create source subdirectory
        const sourceDir = asset.source.replace(/[^a-zA-Z0-9]/g, '_');
        downloadDir = path.join(downloadDir, sourceDir);
        
        await fs.ensureDir(downloadDir);
        return downloadDir;
    }

    generateFileName(asset, fileInfo) {
        const baseName = asset.title.replace(/[^a-zA-Z0-9\s-_]/g, '').trim();
        const extension = fileInfo.fileName ? 
            path.extname(fileInfo.fileName) : 
            `.${asset.format}`;
        
        return `${baseName}${extension}`;
    }

    async downloadFile(url, filePath, downloadInfo) {
        return new Promise((resolve, reject) => {
            const startTime = Date.now();
            let lastProgressTime = startTime;
            let lastDownloadedSize = 0;

            const writer = fs.createWriteStream(filePath);
            
            axios({
                method: 'GET',
                url: url,
                responseType: 'stream',
                timeout: 30000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            }).then(response => {
                const totalSize = parseInt(response.headers['content-length'] || '0');
                downloadInfo.totalSize = totalSize;
                
                let downloadedSize = 0;
                
                response.data.on('data', (chunk) => {
                    downloadedSize += chunk.length;
                    downloadInfo.downloadedSize = downloadedSize;
                    
                    // Calculate progress and speed
                    const progress = totalSize > 0 ? Math.round((downloadedSize / totalSize) * 100) : 0;
                    downloadInfo.progress = progress;
                    
                    // Calculate speed (every second)
                    const now = Date.now();
                    if (now - lastProgressTime >= 1000) {
                        const timeDiff = (now - lastProgressTime) / 1000;
                        const sizeDiff = downloadedSize - lastDownloadedSize;
                        downloadInfo.speed = Math.round(sizeDiff / timeDiff);
                        
                        lastProgressTime = now;
                        lastDownloadedSize = downloadedSize;
                        
                        this.emitProgress(downloadInfo);
                    }
                });
                
                response.data.pipe(writer);
                
                writer.on('finish', () => {
                    downloadInfo.progress = 100;
                    this.emitProgress(downloadInfo);
                    resolve();
                });
                
                writer.on('error', reject);
                response.data.on('error', reject);
                
            }).catch(reject);
        });
    }

    emitProgress(downloadInfo) {
        process.nextTick(() => {
            this.emit('download-progress', {
                id: downloadInfo.id,
                status: downloadInfo.status,
                progress: downloadInfo.progress,
                speed: downloadInfo.speed,
                downloadedSize: downloadInfo.downloadedSize,
                totalSize: downloadInfo.totalSize,
                title: downloadInfo.asset.title
            });
        });
    }

    emitComplete(downloadInfo) {
        process.nextTick(() => {
            this.emit('download-complete', {
                id: downloadInfo.id,
                filePath: downloadInfo.filePath,
                title: downloadInfo.asset.title
            });
        });
    }

    emitError(downloadInfo) {
        process.nextTick(() => {
            this.emit('download-error', {
                id: downloadInfo.id,
                error: downloadInfo.error,
                title: downloadInfo.asset.title
            });
        });
    }

    getProgress() {
        const progress = [];
        
        // Add queued downloads
        for (const download of this.downloadQueue) {
            progress.push({
                id: download.id,
                status: 'queued',
                progress: 0,
                speed: 0,
                title: download.asset.title
            });
        }
        
        // Add active downloads
        for (const [id, download] of this.activeDownloads) {
            progress.push({
                id: download.id,
                status: download.status,
                progress: download.progress,
                speed: download.speed,
                downloadedSize: download.downloadedSize,
                totalSize: download.totalSize,
                title: download.asset.title
            });
        }
        
        return progress;
    }

    cancelDownload(downloadId) {
        // Remove from queue if queued
        this.downloadQueue = this.downloadQueue.filter(d => d.id !== downloadId);
        
        // Cancel active download
        const activeDownload = this.activeDownloads.get(downloadId);
        if (activeDownload) {
            activeDownload.cancelled = true;
            this.activeDownloads.delete(downloadId);
            
            // Clean up partial file
            if (activeDownload.filePath && fs.existsSync(activeDownload.filePath)) {
                fs.unlink(activeDownload.filePath).catch(console.error);
            }
            
            this.processQueue();
        }
    }

    pauseDownload(downloadId) {
        const activeDownload = this.activeDownloads.get(downloadId);
        if (activeDownload) {
            activeDownload.paused = true;
            activeDownload.status = 'paused';
            this.emitProgress(activeDownload);
        }
    }

    resumeDownload(downloadId) {
        const activeDownload = this.activeDownloads.get(downloadId);
        if (activeDownload && activeDownload.paused) {
            activeDownload.paused = false;
            activeDownload.status = 'downloading';
            this.emitProgress(activeDownload);
        }
    }

    clearCompleted() {
        // This method would be called from the UI to clear completed downloads
        // For now, downloads auto-clear after completion
    }

    async retryDownload(downloadId) {
        // Find the failed download info and retry
        const failedDownload = Array.from(this.activeDownloads.values())
            .find(d => d.id === downloadId && d.status === 'error');
        
        if (failedDownload) {
            this.activeDownloads.delete(downloadId);
            const newDownloadId = await this.startDownload(failedDownload.asset);
            return newDownloadId;
        }
        
        return null;
    }

    // Utility methods for file format conversion
    async convertFormat(filePath, targetFormat) {
        // This would integrate with tools like Blender's command line interface
        // or other 3D format conversion libraries
        try {
            const FileConverter = require('./fileConverter');
            const converter = new FileConverter();
            return await converter.convert(filePath, targetFormat);
        } catch (error) {
            console.warn('Format conversion failed:', error);
            return null;
        }
    }

    getStats() {
        return {
            totalDownloads: this.activeDownloads.size + this.downloadQueue.length,
            activeDownloads: this.activeDownloads.size,
            queuedDownloads: this.downloadQueue.length,
            completedToday: 0, // Would need to track in database
            totalDataDownloaded: 0 // Would need to track in database
        };
    }

    // File organization helpers
    async organizeDownloads() {
        try {
            const downloadDir = this.settings.downloadPath;
            const files = await fs.readdir(downloadDir, { withFileTypes: true });
            
            for (const file of files) {
                if (file.isFile()) {
                    const ext = path.extname(file.name).toLowerCase().substring(1);
                    const category = this.getFormatCategory(ext);
                    
                    if (category) {
                        const categoryDir = path.join(downloadDir, category);
                        await fs.ensureDir(categoryDir);
                        
                        const oldPath = path.join(downloadDir, file.name);
                        const newPath = path.join(categoryDir, file.name);
                        
                        if (!fs.existsSync(newPath)) {
                            await fs.move(oldPath, newPath);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('File organization failed:', error);
        }
    }

    getFormatCategory(extension) {
        const formatMapping = {
            'fbx': '3D-Models',
            'obj': '3D-Models',
            'blend': 'Blender-Files',
            'dae': '3D-Models',
            '3ds': '3D-Models',
            'stl': '3D-Print-Models',
            'ply': '3D-Models',
            'max': '3DS-Max-Files',
            'c4d': 'Cinema4D-Files',
            'ma': 'Maya-Files',
            'mb': 'Maya-Files'
        };
        
        return formatMapping[extension] || '3D-Models';
    }

    // Database operations for tracking download history
    async saveDownloadHistory(downloadInfo) {
        try {
            const db = require('./simpleDatabase');
            await db.saveDownload({
                id: downloadInfo.id,
                assetTitle: downloadInfo.asset.title,
                source: downloadInfo.asset.source,
                format: downloadInfo.asset.format,
                filePath: downloadInfo.filePath,
                downloadDate: new Date().toISOString(),
                fileSize: downloadInfo.totalSize,
                category: downloadInfo.asset.category,
                license: downloadInfo.asset.license,
                sourceUrl: downloadInfo.asset.sourceUrl,
                thumbnailUrl: downloadInfo.asset.thumbnail
            });
        } catch (error) {
            console.warn('Failed to save download history:', error);
        }
    }

    async getDownloadHistory() {
        try {
            const db = require('./simpleDatabase');
            return await db.getDownloadHistory();
        } catch (error) {
            console.warn('Failed to get download history:', error);
            return [];
        }
    }
}

module.exports = DownloadManager;
