class AssetFinderUI {
    constructor() {
        this.currentSettings = null;
        this.searchResults = [];
        this.currentView = 'grid';
        this.downloadProgress = new Map();
        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.setupDownloadListeners();
        await this.loadSettings();
        this.startProgressPolling();
    }

    setupEventListeners() {
        // Search functionality
        document.getElementById('searchBtn').addEventListener('click', () => this.performSearch());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performSearch();
        });

        // View controls
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.closest('.view-btn').dataset.view;
                this.changeView(view);
            });
        });

        // Settings modal
        document.getElementById('settingsBtn').addEventListener('click', () => this.openSettings());
        document.getElementById('closeSettingsBtn').addEventListener('click', () => this.closeSettings());
        document.getElementById('cancelSettingsBtn').addEventListener('click', () => this.closeSettings());
        document.getElementById('saveSettingsBtn').addEventListener('click', () => this.saveSettings());
        document.getElementById('selectFolderBtn').addEventListener('click', () => this.selectDownloadFolder());

        // Preview modal
        document.getElementById('closePreviewBtn').addEventListener('click', () => this.closePreview());

        // Sidebar toggle
        document.getElementById('toggleSidebar').addEventListener('click', () => this.toggleSidebar());

        // Close modals on background click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    setupDownloadListeners() {
        // Set up real-time download progress listeners
        window.electronAPI.onDownloadProgress((data) => {
            this.updateDownloadProgress(data);
        });

        window.electronAPI.onDownloadComplete((data) => {
            this.onDownloadComplete(data);
        });

        window.electronAPI.onDownloadError((data) => {
            this.onDownloadError(data);
        });
    }

    async loadSettings() {
        try {
            this.currentSettings = await window.electronAPI.getSettings();
            this.populateSettingsForm();
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    populateSettingsForm() {
        if (!this.currentSettings) return;

        document.getElementById('downloadPath').value = this.currentSettings.downloadPath || '';
        document.getElementById('maxDownloads').value = this.currentSettings.maxConcurrentDownloads || 3;
        document.getElementById('autoCreateFolders').checked = this.currentSettings.autoCreateFolders || false;
        document.getElementById('aiProvider').value = this.currentSettings.aiProvider || 'openai';
        document.getElementById('apiKey').value = this.currentSettings.apiKey || '';

        // Set preferred formats
        const formatPrefs = this.currentSettings.preferredFormats || [];
        document.querySelectorAll('.format-pref').forEach(checkbox => {
            checkbox.checked = formatPrefs.includes(checkbox.value);
        });
    }

    async performSearch() {
        const query = document.getElementById('searchInput').value.trim();
        if (!query) return;

        this.showLoading(true);
        this.hideResults();

        try {
            const filters = this.getSearchFilters();
            const results = await window.electronAPI.searchAssets(query, filters);
            
            this.searchResults = results;
            this.displayResults(results);
            this.showLoading(false);
            
            const title = `Found ${results.length} assets for "${query}"`;
            document.getElementById('resultsTitle').textContent = title;
            
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Search failed. Please check your settings and try again.');
            this.showLoading(false);
        }
    }

    getSearchFilters() {
        const formatFilter = document.getElementById('formatFilter');
        const selectedFormats = Array.from(formatFilter.selectedOptions).map(option => option.value);
        
        return {
            formats: selectedFormats.length > 0 ? selectedFormats : null,
            category: document.getElementById('categoryFilter').value || null,
            license: document.getElementById('licenseFilter').value || null
        };
    }

    displayResults(results) {
        const grid = document.getElementById('resultsGrid');
        
        if (results.length === 0) {
            this.showNoResults();
            return;
        }

        grid.innerHTML = '';
        
        results.forEach((asset, index) => {
            const card = this.createAssetCard(asset, index);
            grid.appendChild(card);
        });

        this.hideNoResults();
        grid.style.display = 'grid';
    }

    createAssetCard(asset, index) {
        const card = document.createElement('div');
        card.className = 'asset-card';
        card.dataset.assetIndex = index;

        card.innerHTML = `
            <div class="asset-thumbnail">
                <img src="${asset.thumbnail || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjgwIiBoZWlnaHQ9IjE4MCIgdmlld0JveD0iMCAwIDI4MCAxODAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyODAiIGhlaWdodD0iMTgwIiBmaWxsPSIjMmEyYTJhIi8+Cjx0ZXh0IHg9IjE0MCIgeT0iOTAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NjY2NiI+Tm8gUHJldmlldyBBdmFpbGFibGU8L3RleHQ+Cjwvc3ZnPg=='}" alt="${asset.title}" loading="lazy">
                <div class="asset-format-badge">${asset.format?.toUpperCase() || 'N/A'}</div>
            </div>
            <div class="asset-info">
                <h3 class="asset-title">${asset.title}</h3>
                <p class="asset-description">${asset.description || 'No description available'}</p>
                <div class="asset-meta">
                    <span class="source">${asset.source}</span>
                    <span class="size">${asset.fileSize || 'Unknown size'}</span>
                </div>
                <div class="asset-actions">
                    <button class="btn btn-primary btn-small download-btn" data-asset-index="${index}">
                        <i class="fas fa-download"></i> Download
                    </button>
                    <button class="btn btn-secondary btn-small preview-btn" data-asset-index="${index}">
                        <i class="fas fa-eye"></i> Preview
                    </button>
                </div>
            </div>
        `;

        // Add event listeners
        card.querySelector('.download-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.downloadAsset(asset);
        });

        card.querySelector('.preview-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.showAssetPreview(asset);
        });

        // Card click for preview
        card.addEventListener('click', () => this.showAssetPreview(asset));

        return card;
    }

    async downloadAsset(asset) {
        try {
            const downloadId = await window.electronAPI.downloadAsset(asset);
            this.addDownloadToSidebar(asset, downloadId);
        } catch (error) {
            console.error('Download error:', error);
            this.showError(`Failed to start download: ${error.message}`);
        }
    }

    addDownloadToSidebar(asset, downloadId) {
        const downloadsList = document.getElementById('downloadsList');
        const emptyMessage = downloadsList.querySelector('.empty-downloads');
        
        if (emptyMessage) {
            emptyMessage.style.display = 'none';
        }

        const downloadItem = document.createElement('div');
        downloadItem.className = 'download-item';
        downloadItem.dataset.downloadId = downloadId;

        downloadItem.innerHTML = `
            <div class="download-header">
                <div class="download-title">${asset.title}</div>
                <div class="download-status">Starting...</div>
            </div>
            <div class="download-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: 0%"></div>
                </div>
            </div>
            <div class="download-meta">
                <span class="format">${asset.format?.toUpperCase()}</span>
                <span class="speed">0 KB/s</span>
            </div>
        `;

        downloadsList.appendChild(downloadItem);
        this.downloadProgress.set(downloadId, { element: downloadItem, progress: 0 });
    }

    updateDownloadProgress(data) {
        const downloadInfo = this.downloadProgress.get(data.id);
        if (!downloadInfo) return;

        const element = downloadInfo.element;
        const progressFill = element.querySelector('.progress-fill');
        const statusElement = element.querySelector('.download-status');
        const speedElement = element.querySelector('.speed');

        progressFill.style.width = `${data.progress}%`;
        statusElement.textContent = data.status;
        
        if (data.speed) {
            speedElement.textContent = this.formatSpeed(data.speed);
        }

        this.downloadProgress.set(data.id, { ...downloadInfo, progress: data.progress });
    }

    onDownloadComplete(data) {
        const downloadInfo = this.downloadProgress.get(data.id);
        if (!downloadInfo) return;

        const element = downloadInfo.element;
        const statusElement = element.querySelector('.download-status');
        const progressFill = element.querySelector('.progress-fill');

        statusElement.textContent = 'Complete';
        statusElement.className = 'download-status text-success';
        progressFill.style.width = '100%';

        // Remove from progress tracking after a delay
        setTimeout(() => {
            element.remove();
            this.downloadProgress.delete(data.id);
            this.checkEmptyDownloads();
        }, 3000);
    }

    onDownloadError(data) {
        const downloadInfo = this.downloadProgress.get(data.id);
        if (!downloadInfo) return;

        const element = downloadInfo.element;
        const statusElement = element.querySelector('.download-status');

        statusElement.textContent = 'Error';
        statusElement.className = 'download-status text-error';

        // Show retry option
        setTimeout(() => {
            element.remove();
            this.downloadProgress.delete(data.id);
            this.checkEmptyDownloads();
        }, 5000);

        this.showError(`Download failed: ${data.error}`);
    }

    checkEmptyDownloads() {
        const downloadsList = document.getElementById('downloadsList');
        const items = downloadsList.querySelectorAll('.download-item');
        const emptyMessage = downloadsList.querySelector('.empty-downloads');
        
        if (items.length === 0 && emptyMessage) {
            emptyMessage.style.display = 'block';
        }
    }

    showAssetPreview(asset) {
        const modal = document.getElementById('previewModal');
        
        document.getElementById('previewTitle').textContent = 'Asset Preview';
        document.getElementById('previewImage').src = asset.thumbnail || '';
        document.getElementById('previewAssetTitle').textContent = asset.title;
        document.getElementById('previewDescription').textContent = asset.description || 'No description available';
        document.getElementById('previewFormat').textContent = asset.format?.toUpperCase() || 'N/A';
        document.getElementById('previewSize').textContent = asset.fileSize || 'Unknown';
        document.getElementById('previewLicense').textContent = asset.license || 'Unknown';
        document.getElementById('previewSource').textContent = asset.source || 'Unknown';

        // Set up download button
        const downloadBtn = document.getElementById('downloadPreviewBtn');
        downloadBtn.onclick = () => {
            this.downloadAsset(asset);
            this.closePreview();
        };

        // Set up view source button
        const viewSourceBtn = document.getElementById('viewSourceBtn');
        viewSourceBtn.onclick = () => {
            if (asset.sourceUrl) {
                window.electronAPI.openExternal(asset.sourceUrl);
            }
        };

        modal.classList.add('active');
    }

    closePreview() {
        document.getElementById('previewModal').classList.remove('active');
    }

    changeView(view) {
        this.currentView = view;
        
        // Update active button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        // Update grid class
        const grid = document.getElementById('resultsGrid');
        grid.className = view === 'list' ? 'results-grid list-view' : 'results-grid';
    }

    showLoading(show) {
        const loadingState = document.getElementById('loadingState');
        loadingState.style.display = show ? 'block' : 'none';
    }

    hideResults() {
        document.getElementById('resultsGrid').style.display = 'none';
        this.hideNoResults();
    }

    showNoResults() {
        document.getElementById('noResults').style.display = 'block';
        document.getElementById('resultsGrid').style.display = 'none';
    }

    hideNoResults() {
        document.getElementById('noResults').style.display = 'none';
    }

    async openSettings() {
        await this.loadSettings();
        this.populateSettingsForm();
        document.getElementById('settingsModal').classList.add('active');
    }

    closeSettings() {
        document.getElementById('settingsModal').classList.remove('active');
    }

    async selectDownloadFolder() {
        try {
            const folderPath = await window.electronAPI.selectDownloadFolder();
            if (folderPath) {
                document.getElementById('downloadPath').value = folderPath;
            }
        } catch (error) {
            console.error('Error selecting folder:', error);
        }
    }

    async saveSettings() {
        const settings = {
            downloadPath: document.getElementById('downloadPath').value,
            maxConcurrentDownloads: parseInt(document.getElementById('maxDownloads').value),
            autoCreateFolders: document.getElementById('autoCreateFolders').checked,
            aiProvider: document.getElementById('aiProvider').value,
            apiKey: document.getElementById('apiKey').value,
            preferredFormats: Array.from(document.querySelectorAll('.format-pref:checked')).map(cb => cb.value)
        };

        try {
            const success = await window.electronAPI.saveSettings(settings);
            if (success) {
                this.currentSettings = settings;
                this.closeSettings();
                this.showSuccess('Settings saved successfully!');
            } else {
                this.showError('Failed to save settings');
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            this.showError('Error saving settings');
        }
    }

    toggleSidebar() {
        const sidebar = document.getElementById('downloadsSidebar');
        const toggleBtn = document.getElementById('toggleSidebar');
        const icon = toggleBtn.querySelector('i');
        
        sidebar.classList.toggle('collapsed');
        
        if (sidebar.classList.contains('collapsed')) {
            icon.className = 'fas fa-chevron-left';
        } else {
            icon.className = 'fas fa-chevron-right';
        }
    }

    async startProgressPolling() {
        // Poll for download progress every 500ms
        setInterval(async () => {
            try {
                const progress = await window.electronAPI.getDownloadProgress();
                // Progress updates are handled by the event listeners
            } catch (error) {
                // Silently handle errors in polling
            }
        }, 500);
    }

    formatSpeed(bytesPerSecond) {
        const units = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
        let size = bytesPerSecond;
        let unitIndex = 0;
        
        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }
        
        return `${size.toFixed(1)} ${units[unitIndex]}`;
    }

    formatFileSize(bytes) {
        const units = ['B', 'KB', 'MB', 'GB'];
        let size = bytes;
        let unitIndex = 0;
        
        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }
        
        return `${size.toFixed(1)} ${units[unitIndex]}`;
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'error' ? 'var(--error-color)' : 
                       type === 'success' ? 'var(--success-color)' : 
                       'var(--primary-color)'};
            color: white;
            border-radius: 6px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 4000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AssetFinderUI();
});

// Add CSS animations for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyles);
