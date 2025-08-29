const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs-extra');

class Database {
    constructor() {
        this.dbPath = path.join(__dirname, '..', 'config', 'downloads.db');
        this.db = null;
        this.init();
    }

    async init() {
        try {
            // Ensure config directory exists
            const configDir = path.dirname(this.dbPath);
            await fs.ensureDir(configDir);
            
            // Initialize database
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('Error opening database:', err);
                } else {
                    console.log('Database connected successfully');
                    this.createTables();
                }
            });
        } catch (error) {
            console.error('Database initialization failed:', error);
        }
    }

    createTables() {
        const createDownloadsTable = `
            CREATE TABLE IF NOT EXISTS downloads (
                id TEXT PRIMARY KEY,
                asset_title TEXT NOT NULL,
                source TEXT NOT NULL,
                format TEXT,
                file_path TEXT,
                download_date TEXT,
                file_size INTEGER,
                category TEXT,
                license TEXT,
                source_url TEXT,
                thumbnail_url TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        const createSearchHistoryTable = `
            CREATE TABLE IF NOT EXISTS search_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                query TEXT NOT NULL,
                filters TEXT,
                results_count INTEGER,
                search_date DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        const createFavoritesTable = `
            CREATE TABLE IF NOT EXISTS favorites (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                asset_id TEXT NOT NULL,
                asset_title TEXT NOT NULL,
                source TEXT NOT NULL,
                thumbnail_url TEXT,
                added_date DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        const createTagsTable = `
            CREATE TABLE IF NOT EXISTS tags (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                download_id TEXT,
                tag TEXT,
                FOREIGN KEY (download_id) REFERENCES downloads (id)
            )
        `;

        this.db.run(createDownloadsTable);
        this.db.run(createSearchHistoryTable);
        this.db.run(createFavoritesTable);
        this.db.run(createTagsTable);
    }

    async saveDownload(downloadData) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO downloads (
                    id, asset_title, source, format, file_path, 
                    download_date, file_size, category, license, 
                    source_url, thumbnail_url
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            this.db.run(sql, [
                downloadData.id,
                downloadData.assetTitle,
                downloadData.source,
                downloadData.format,
                downloadData.filePath,
                downloadData.downloadDate,
                downloadData.fileSize,
                downloadData.category || null,
                downloadData.license || null,
                downloadData.sourceUrl || null,
                downloadData.thumbnailUrl || null
            ], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    async getDownloadHistory(limit = 100, offset = 0) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM downloads 
                ORDER BY download_date DESC 
                LIMIT ? OFFSET ?
            `;

            this.db.all(sql, [limit, offset], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async getDownloadById(id) {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM downloads WHERE id = ?';
            
            this.db.get(sql, [id], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    async getDownloadsBySource(source) {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM downloads WHERE source = ? ORDER BY download_date DESC';
            
            this.db.all(sql, [source], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async getDownloadsByCategory(category) {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM downloads WHERE category = ? ORDER BY download_date DESC';
            
            this.db.all(sql, [category], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async searchDownloads(query) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM downloads 
                WHERE asset_title LIKE ? OR source LIKE ? 
                ORDER BY download_date DESC
            `;
            
            const searchQuery = `%${query}%`;
            
            this.db.all(sql, [searchQuery, searchQuery], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async deleteDownload(id) {
        return new Promise((resolve, reject) => {
            // Also delete associated tags
            this.db.run('DELETE FROM tags WHERE download_id = ?', [id]);
            
            const sql = 'DELETE FROM downloads WHERE id = ?';
            
            this.db.run(sql, [id], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes > 0);
                }
            });
        });
    }

    // Search history management
    async saveSearchHistory(query, filters, resultsCount) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO search_history (query, filters, results_count)
                VALUES (?, ?, ?)
            `;

            this.db.run(sql, [
                query,
                JSON.stringify(filters),
                resultsCount
            ], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    async getSearchHistory(limit = 20) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM search_history 
                ORDER BY search_date DESC 
                LIMIT ?
            `;

            this.db.all(sql, [limit], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    // Parse filters JSON
                    const history = rows.map(row => ({
                        ...row,
                        filters: JSON.parse(row.filters || '{}')
                    }));
                    resolve(history);
                }
            });
        });
    }

    async getPopularSearches(limit = 10) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT query, COUNT(*) as search_count, MAX(search_date) as last_search
                FROM search_history 
                GROUP BY query 
                ORDER BY search_count DESC, last_search DESC
                LIMIT ?
            `;

            this.db.all(sql, [limit], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Favorites management
    async addToFavorites(assetData) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO favorites (asset_id, asset_title, source, thumbnail_url)
                VALUES (?, ?, ?, ?)
            `;

            this.db.run(sql, [
                assetData.id,
                assetData.title,
                assetData.source,
                assetData.thumbnail
            ], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    async removeFromFavorites(assetId) {
        return new Promise((resolve, reject) => {
            const sql = 'DELETE FROM favorites WHERE asset_id = ?';
            
            this.db.run(sql, [assetId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes > 0);
                }
            });
        });
    }

    async getFavorites() {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM favorites ORDER BY added_date DESC';
            
            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async isFavorite(assetId) {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT COUNT(*) as count FROM favorites WHERE asset_id = ?';
            
            this.db.get(sql, [assetId], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row.count > 0);
                }
            });
        });
    }

    // Statistics and analytics
    async getDownloadStats() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT 
                    COUNT(*) as total_downloads,
                    COUNT(DISTINCT source) as unique_sources,
                    SUM(file_size) as total_size,
                    AVG(file_size) as avg_size,
                    MIN(download_date) as first_download,
                    MAX(download_date) as last_download
                FROM downloads
            `;

            this.db.get(sql, [], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    async getDownloadsByFormat() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT format, COUNT(*) as count, SUM(file_size) as total_size
                FROM downloads 
                GROUP BY format 
                ORDER BY count DESC
            `;

            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async getDownloadsByCategory() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT category, COUNT(*) as count
                FROM downloads 
                WHERE category IS NOT NULL
                GROUP BY category 
                ORDER BY count DESC
            `;

            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async getRecentDownloads(days = 7) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM downloads 
                WHERE download_date >= datetime('now', '-${days} days')
                ORDER BY download_date DESC
            `;

            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Cleanup methods
    async cleanupOldSearches(days = 30) {
        return new Promise((resolve, reject) => {
            const sql = `
                DELETE FROM search_history 
                WHERE search_date < datetime('now', '-${days} days')
            `;

            this.db.run(sql, [], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes);
                }
            });
        });
    }

    async cleanupOrphanedFiles() {
        try {
            const downloads = await this.getDownloadHistory();
            const orphanedFiles = [];
            
            for (const download of downloads) {
                if (download.file_path && !fs.existsSync(download.file_path)) {
                    orphanedFiles.push(download.id);
                }
            }
            
            // Remove orphaned records
            for (const id of orphanedFiles) {
                await this.deleteDownload(id);
            }
            
            return orphanedFiles.length;
        } catch (error) {
            console.error('Cleanup failed:', error);
            return 0;
        }
    }

    // Backup and restore
    async exportData() {
        try {
            const data = {
                downloads: await this.getDownloadHistory(),
                searchHistory: await this.getSearchHistory(),
                favorites: await this.getFavorites(),
                stats: await this.getDownloadStats()
            };
            
            return JSON.stringify(data, null, 2);
        } catch (error) {
            console.error('Export failed:', error);
            throw error;
        }
    }

    async importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            // Import downloads
            for (const download of data.downloads || []) {
                try {
                    await this.saveDownload(download);
                } catch (error) {
                    console.warn('Failed to import download:', download.id, error);
                }
            }
            
            // Import favorites
            for (const favorite of data.favorites || []) {
                try {
                    await this.addToFavorites(favorite);
                } catch (error) {
                    console.warn('Failed to import favorite:', favorite.asset_id, error);
                }
            }
            
            return true;
        } catch (error) {
            console.error('Import failed:', error);
            throw error;
        }
    }

    close() {
        if (this.db) {
            this.db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err);
                } else {
                    console.log('Database connection closed');
                }
            });
        }
    }
}

// Singleton instance
let dbInstance = null;

module.exports = {
    getInstance: () => {
        if (!dbInstance) {
            dbInstance = new Database();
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
