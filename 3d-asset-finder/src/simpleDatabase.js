const fs = require('fs-extra');
const path = require('path');

class SimpleDatabase {
    constructor() {
        this.dataDir = path.join(__dirname, '..', 'config', 'data');
        this.downloadsFile = path.join(this.dataDir, 'downloads.json');
        this.searchHistoryFile = path.join(this.dataDir, 'search_history.json');
        this.favoritesFile = path.join(this.dataDir, 'favorites.json');
        this.init();
    }

    async init() {
        try {
            await fs.ensureDir(this.dataDir);
            
            // Create empty files if they don't exist
            if (!fs.existsSync(this.downloadsFile)) {
                await fs.writeJson(this.downloadsFile, []);
            }
            if (!fs.existsSync(this.searchHistoryFile)) {
                await fs.writeJson(this.searchHistoryFile, []);
            }
            if (!fs.existsSync(this.favoritesFile)) {
                await fs.writeJson(this.favoritesFile, []);
            }
        } catch (error) {
            console.error('Database initialization failed:', error);
        }
    }

    async saveDownload(downloadData) {
        try {
            const downloads = await fs.readJson(this.downloadsFile);
            const downloadRecord = {
                id: downloadData.id,
                assetTitle: downloadData.assetTitle,
                source: downloadData.source,
                format: downloadData.format,
                filePath: downloadData.filePath,
                downloadDate: downloadData.downloadDate || new Date().toISOString(),
                fileSize: downloadData.fileSize,
                category: downloadData.category,
                license: downloadData.license,
                sourceUrl: downloadData.sourceUrl,
                thumbnailUrl: downloadData.thumbnailUrl,
                createdAt: new Date().toISOString()
            };
            
            downloads.push(downloadRecord);
            await fs.writeJson(this.downloadsFile, downloads, { spaces: 2 });
            return downloadRecord.id;
        } catch (error) {
            console.error('Error saving download:', error);
            throw error;
        }
    }

    async getDownloadHistory(limit = 100, offset = 0) {
        try {
            const downloads = await fs.readJson(this.downloadsFile);
            return downloads
                .sort((a, b) => new Date(b.downloadDate) - new Date(a.downloadDate))
                .slice(offset, offset + limit);
        } catch (error) {
            console.error('Error getting download history:', error);
            return [];
        }
    }

    async getDownloadById(id) {
        try {
            const downloads = await fs.readJson(this.downloadsFile);
            return downloads.find(d => d.id === id);
        } catch (error) {
            console.error('Error getting download by ID:', error);
            return null;
        }
    }

    async deleteDownload(id) {
        try {
            const downloads = await fs.readJson(this.downloadsFile);
            const filteredDownloads = downloads.filter(d => d.id !== id);
            await fs.writeJson(this.downloadsFile, filteredDownloads, { spaces: 2 });
            return filteredDownloads.length < downloads.length;
        } catch (error) {
            console.error('Error deleting download:', error);
            return false;
        }
    }

    async saveSearchHistory(query, filters, resultsCount) {
        try {
            const searchHistory = await fs.readJson(this.searchHistoryFile);
            const searchRecord = {
                id: Date.now(),
                query,
                filters,
                resultsCount,
                searchDate: new Date().toISOString()
            };
            
            searchHistory.push(searchRecord);
            
            // Keep only last 100 searches
            if (searchHistory.length > 100) {
                searchHistory.splice(0, searchHistory.length - 100);
            }
            
            await fs.writeJson(this.searchHistoryFile, searchHistory, { spaces: 2 });
            return searchRecord.id;
        } catch (error) {
            console.error('Error saving search history:', error);
            throw error;
        }
    }

    async getSearchHistory(limit = 20) {
        try {
            const searchHistory = await fs.readJson(this.searchHistoryFile);
            return searchHistory
                .sort((a, b) => new Date(b.searchDate) - new Date(a.searchDate))
                .slice(0, limit);
        } catch (error) {
            console.error('Error getting search history:', error);
            return [];
        }
    }

    async addToFavorites(assetData) {
        try {
            const favorites = await fs.readJson(this.favoritesFile);
            const favoriteRecord = {
                id: Date.now(),
                assetId: assetData.id,
                assetTitle: assetData.title,
                source: assetData.source,
                thumbnailUrl: assetData.thumbnail,
                addedDate: new Date().toISOString()
            };
            
            favorites.push(favoriteRecord);
            await fs.writeJson(this.favoritesFile, favorites, { spaces: 2 });
            return favoriteRecord.id;
        } catch (error) {
            console.error('Error adding to favorites:', error);
            throw error;
        }
    }

    async removeFromFavorites(assetId) {
        try {
            const favorites = await fs.readJson(this.favoritesFile);
            const filteredFavorites = favorites.filter(f => f.assetId !== assetId);
            await fs.writeJson(this.favoritesFile, filteredFavorites, { spaces: 2 });
            return filteredFavorites.length < favorites.length;
        } catch (error) {
            console.error('Error removing from favorites:', error);
            return false;
        }
    }

    async getFavorites() {
        try {
            const favorites = await fs.readJson(this.favoritesFile);
            return favorites.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
        } catch (error) {
            console.error('Error getting favorites:', error);
            return [];
        }
    }

    async getDownloadStats() {
        try {
            const downloads = await fs.readJson(this.downloadsFile);
            const sources = [...new Set(downloads.map(d => d.source))];
            const totalSize = downloads.reduce((sum, d) => sum + (d.fileSize || 0), 0);
            
            return {
                totalDownloads: downloads.length,
                uniqueSources: sources.length,
                totalSize,
                avgSize: downloads.length > 0 ? Math.round(totalSize / downloads.length) : 0,
                firstDownload: downloads.length > 0 ? downloads[0].downloadDate : null,
                lastDownload: downloads.length > 0 ? downloads[downloads.length - 1].downloadDate : null
            };
        } catch (error) {
            console.error('Error getting download stats:', error);
            return {
                totalDownloads: 0,
                uniqueSources: 0,
                totalSize: 0,
                avgSize: 0,
                firstDownload: null,
                lastDownload: null
            };
        }
    }
}

// Singleton instance
let dbInstance = null;

module.exports = {
    getInstance: () => {
        if (!dbInstance) {
            dbInstance = new SimpleDatabase();
        }
        return dbInstance;
    },
    
    // Convenience methods
    saveDownload: (data) => module.exports.getInstance().saveDownload(data),
    getDownloadHistory: (limit, offset) => module.exports.getInstance().getDownloadHistory(limit, offset),
    getDownloadStats: () => module.exports.getInstance().getDownloadStats(),
    addToFavorites: (data) => module.exports.getInstance().addToFavorites(data),
    getFavorites: () => module.exports.getInstance().getFavorites(),
    saveSearchHistory: (query, filters, count) => module.exports.getInstance().saveSearchHistory(query, filters, count)
};
