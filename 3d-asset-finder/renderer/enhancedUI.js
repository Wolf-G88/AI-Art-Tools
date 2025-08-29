class EnhancedUIManager {
    constructor() {
        this.particles = [];
        this.currentAsset = null;
        this.searchSuggestions = [
            'medieval castle', 'sports car', 'dragon character', 'office chair',
            'pine tree', 'smartphone', 'warrior sword', 'coffee mug',
            'space station', 'cute dog', 'kitchen table', 'fantasy helmet'
        ];
        this.init();
    }

    init() {
        this.setupEnhancedEvents();
        this.createBackgroundParticles();
        this.setupSearchSuggestions();
        this.setupContextMenu();
        this.setupFloatingActions();
        this.checkAIStatus();
        this.startParticleAnimation();
    }

    setupEnhancedEvents() {
        // Enhanced search input with suggestions
        const searchInput = document.getElementById('searchInput');
        const suggestions = document.getElementById('searchSuggestions');
        
        searchInput.addEventListener('input', (e) => {
            this.showSearchSuggestions(e.target.value);
        });

        searchInput.addEventListener('focus', () => {
            if (searchInput.value) {
                this.showSearchSuggestions(searchInput.value);
            }
        });

        searchInput.addEventListener('blur', () => {
            // Delay hiding to allow clicking on suggestions
            setTimeout(() => {
                suggestions.style.display = 'none';
            }, 200);
        });

        // Voice search button (placeholder)
        document.getElementById('voiceSearchBtn').addEventListener('click', () => {
            this.showNotification('Voice search coming in future update!', 'info');
        });

        // Enhanced asset card interactions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.asset-card')) {
                this.addCardEnhancements(e.target.closest('.asset-card'));
            }
        });
    }

    setupFloatingActions() {
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.refreshCurrentSearch();
        });

        document.getElementById('historyBtn').addEventListener('click', () => {
            this.showDownloadHistory();
        });

        document.getElementById('favoritesBtn').addEventListener('click', () => {
            this.showFavorites();
        });

        document.getElementById('helpBtn').addEventListener('click', () => {
            this.showHelpDialog();
        });
    }

    setupSearchSuggestions() {
        const suggestionsContainer = document.getElementById('searchSuggestions');
        
        // Add click handlers for suggestions
        suggestionsContainer.addEventListener('click', (e) => {
            if (e.target.closest('.suggestion-item')) {
                const suggestion = e.target.closest('.suggestion-item').querySelector('.suggestion-text').textContent;
                document.getElementById('searchInput').value = suggestion;
                suggestionsContainer.style.display = 'none';
                // Trigger search
                document.getElementById('searchBtn').click();
            }
        });
    }

    showSearchSuggestions(input) {
        const suggestions = document.getElementById('searchSuggestions');
        
        if (!input || input.length < 2) {
            suggestions.style.display = 'none';
            return;
        }

        const filtered = this.searchSuggestions.filter(s => 
            s.toLowerCase().includes(input.toLowerCase())
        );

        if (filtered.length === 0) {
            suggestions.style.display = 'none';
            return;
        }

        suggestions.innerHTML = filtered.map(suggestion => `
            <div class="suggestion-item">
                <div class="suggestion-text">${suggestion}</div>
                <div class="suggestion-source">Popular search</div>
            </div>
        `).join('');

        suggestions.style.display = 'block';
    }

    setupContextMenu() {
        let currentAsset = null;

        document.addEventListener('contextmenu', (e) => {
            const assetCard = e.target.closest('.asset-card');
            if (assetCard) {
                e.preventDefault();
                currentAsset = this.getAssetFromCard(assetCard);
                this.showContextMenu(e.pageX, e.pageY);
            }
        });

        document.addEventListener('click', () => {
            this.hideContextMenu();
        });

        // Context menu actions
        document.getElementById('contextDownload').addEventListener('click', () => {
            if (currentAsset) {
                this.downloadAssetFromContext(currentAsset);
            }
        });

        document.getElementById('contextPreview').addEventListener('click', () => {
            if (currentAsset) {
                this.previewAssetFromContext(currentAsset);
            }
        });

        document.getElementById('contextFavorite').addEventListener('click', () => {
            if (currentAsset) {
                this.addToFavorites(currentAsset);
            }
        });

        document.getElementById('contextCopyLink').addEventListener('click', () => {
            if (currentAsset) {
                this.copyAssetLink(currentAsset);
            }
        });

        document.getElementById('contextViewSource').addEventListener('click', () => {
            if (currentAsset) {
                window.electronAPI.openExternal(currentAsset.sourceUrl);
            }
        });
    }

    showContextMenu(x, y) {
        const contextMenu = document.getElementById('contextMenu');
        contextMenu.style.left = `${x}px`;
        contextMenu.style.top = `${y}px`;
        contextMenu.style.display = 'block';
    }

    hideContextMenu() {
        document.getElementById('contextMenu').style.display = 'none';
    }

    createBackgroundParticles() {
        const particlesContainer = document.getElementById('backgroundParticles');
        const particleCount = 15;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 20 + 's';
            particle.style.animationDuration = (15 + Math.random() * 10) + 's';
            particlesContainer.appendChild(particle);
        }
    }

    startParticleAnimation() {
        // Add occasional new particles
        setInterval(() => {
            this.addRandomParticle();
        }, 5000);
    }

    addRandomParticle() {
        const particlesContainer = document.getElementById('backgroundParticles');
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        
        particlesContainer.appendChild(particle);
        
        // Remove after animation
        setTimeout(() => {
            particle.remove();
        }, 25000);
    }

    addCardEnhancements(card) {
        // Add visual feedback when cards are interacted with
        card.classList.add('asset-card-enhanced', 'will-change-transform');
        
        // Add category icon
        const category = this.getCategoryFromCard(card);
        if (category && !card.querySelector('.category-icon')) {
            const icon = this.createCategoryIcon(category);
            const title = card.querySelector('.asset-title');
            if (title) {
                title.insertBefore(icon, title.firstChild);
            }
        }

        // Add source badge
        const source = this.getSourceFromCard(card);
        if (source && !card.querySelector('.source-badge')) {
            const badge = this.createSourceBadge(source);
            const meta = card.querySelector('.asset-meta');
            if (meta) {
                meta.appendChild(badge);
            }
        }
    }

    createCategoryIcon(category) {
        const icon = document.createElement('span');
        icon.className = `category-icon ${category}`;
        
        const iconMap = {
            characters: '👤',
            vehicles: '🚗',
            buildings: '🏢',
            furniture: '🪑',
            nature: '🌿',
            weapons: '⚔️',
            animals: '🐾',
            electronics: '📱',
            food: '🍎'
        };
        
        icon.textContent = iconMap[category] || '📦';
        return icon;
    }

    createSourceBadge(source) {
        const badge = document.createElement('span');
        const cleanSource = source.toLowerCase().replace(/\s+/g, '');
        badge.className = `source-badge ${cleanSource}`;
        badge.textContent = source;
        return badge;
    }

    getCategoryFromCard(card) {
        // Extract category from card data or title
        const title = card.querySelector('.asset-title')?.textContent.toLowerCase() || '';
        
        if (title.includes('car') || title.includes('vehicle')) return 'vehicles';
        if (title.includes('character') || title.includes('person')) return 'characters';
        if (title.includes('building') || title.includes('house')) return 'buildings';
        if (title.includes('tree') || title.includes('plant')) return 'nature';
        if (title.includes('weapon') || title.includes('sword')) return 'weapons';
        if (title.includes('animal') || title.includes('cat') || title.includes('dog')) return 'animals';
        if (title.includes('phone') || title.includes('computer')) return 'electronics';
        if (title.includes('chair') || title.includes('table')) return 'furniture';
        if (title.includes('food') || title.includes('fruit')) return 'food';
        
        return 'furniture';
    }

    getSourceFromCard(card) {
        return card.querySelector('.source')?.textContent || 'Unknown';
    }

    getAssetFromCard(card) {
        // Extract asset data from card for context menu
        return {
            title: card.querySelector('.asset-title')?.textContent || '',
            source: card.querySelector('.source')?.textContent || '',
            sourceUrl: card.dataset.sourceUrl || '#',
            thumbnail: card.querySelector('.asset-thumbnail img')?.src || ''
        };
    }

    async checkAIStatus() {
        try {
            const settings = await window.electronAPI.getSettings();
            const statusElement = document.getElementById('aiStatus');
            const indicator = statusElement.querySelector('.status-indicator');
            const text = statusElement.querySelector('span');
            
            if (settings.aiProvider && settings.apiKey) {
                indicator.className = 'status-indicator status-online';
                text.textContent = `AI: ${settings.aiProvider.charAt(0).toUpperCase() + settings.aiProvider.slice(1)} Connected`;
                statusElement.className = 'ai-status connected';
            } else {
                indicator.className = 'status-indicator status-error';
                text.textContent = 'AI: Not Configured';
                statusElement.className = 'ai-status error';
            }
        } catch (error) {
            console.error('Error checking AI status:', error);
        }
    }

    refreshCurrentSearch() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput.value) {
            this.showLoadingOverlay('Refreshing search results...');
            document.getElementById('searchBtn').click();
            setTimeout(() => {
                this.hideLoadingOverlay();
            }, 2000);
        } else {
            this.showNotification('Enter a search query first', 'info');
        }
    }

    showDownloadHistory() {
        this.showNotification('Download history feature coming soon!', 'info');
        // TODO: Implement download history modal
    }

    showFavorites() {
        this.showNotification('Favorites feature coming soon!', 'info');
        // TODO: Implement favorites modal
    }

    showHelpDialog() {
        const helpContent = `
        <div style="text-align: left;">
            <h3>🎯 How to Use</h3>
            <p><strong>Search:</strong> Type natural language descriptions like "medieval sword" or "sports car"</p>
            <p><strong>Filters:</strong> Use format, category, and license filters to narrow results</p>
            <p><strong>Download:</strong> Click download button or right-click for options</p>
            <p><strong>Preview:</strong> Click on any asset card to see details</p>
            
            <h3>🤖 AI Features</h3>
            <p><strong>Smart Search:</strong> AI understands context and finds relevant assets</p>
            <p><strong>Auto-categorization:</strong> Assets are automatically organized</p>
            <p><strong>Relevance Ranking:</strong> Best matches shown first</p>
            
            <h3>⚙️ Tips</h3>
            <p><strong>Configure AI:</strong> Add OpenAI or Claude API key in settings for better results</p>
            <p><strong>File Organization:</strong> Enable auto-folders in settings</p>
            <p><strong>Format Conversion:</strong> Install Blender for format conversion</p>
        </div>
        `;
        
        this.showCustomDialog('Help & Tips', helpContent);
    }

    showCustomDialog(title, content) {
        // Create a temporary modal for custom content
        const modal = document.createElement('div');
        modal.className = 'modal modal-enhanced active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="btn btn-text close-btn">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary">Got it!</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Close handlers
        const closeButtons = modal.querySelectorAll('.close-btn, .modal-footer .btn');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                modal.remove();
            });
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    downloadAssetFromContext(asset) {
        // Implement download logic
        this.showNotification(`Starting download: ${asset.title}`, 'info');
    }

    previewAssetFromContext(asset) {
        // Trigger preview modal
        this.showNotification(`Opening preview: ${asset.title}`, 'info');
    }

    async addToFavorites(asset) {
        try {
            // Add to favorites logic would go here
            this.showNotification(`Added to favorites: ${asset.title}`, 'success');
        } catch (error) {
            this.showNotification('Failed to add to favorites', 'error');
        }
    }

    copyAssetLink(asset) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(asset.sourceUrl).then(() => {
                this.showNotification('Link copied to clipboard!', 'success');
            }).catch(() => {
                this.showNotification('Failed to copy link', 'error');
            });
        }
    }

    showLoadingOverlay(text = 'Processing...') {
        const overlay = document.getElementById('loadingOverlay');
        const textElement = overlay.querySelector('.loading-text');
        textElement.textContent = text;
        overlay.style.display = 'flex';
    }

    hideLoadingOverlay() {
        document.getElementById('loadingOverlay').style.display = 'none';
    }

    updateDownloadStats(stats) {
        document.getElementById('activeDownloadsCount').textContent = stats.active || 0;
        document.getElementById('queuedDownloadsCount').textContent = stats.queued || 0;
        document.getElementById('totalDownloadsCount').textContent = stats.total || 0;
    }

    enhanceAssetCard(cardElement, asset) {
        // Add enhanced visual elements to asset cards
        cardElement.classList.add('asset-card-enhanced', 'glow-on-hover', 'interactive-element');
        
        // Add format badge enhancements
        const formatBadge = cardElement.querySelector('.asset-format-badge');
        if (formatBadge) {
            formatBadge.classList.add('format-badge-enhanced');
        }
        
        // Add thumbnail enhancements
        const thumbnail = cardElement.querySelector('.asset-thumbnail');
        if (thumbnail) {
            thumbnail.classList.add('asset-thumbnail-3d');
            
            // Add overlay
            const overlay = document.createElement('div');
            overlay.className = 'thumbnail-overlay';
            thumbnail.appendChild(overlay);
        }
        
        // Add license badge
        if (asset.license) {
            const licenseBadge = document.createElement('span');
            licenseBadge.className = `license-badge ${asset.license}`;
            licenseBadge.textContent = asset.license.toUpperCase();
            
            const meta = cardElement.querySelector('.asset-meta');
            if (meta) {
                meta.appendChild(licenseBadge);
            }
        }
    }

    createEnhancedDownloadItem(asset, downloadId) {
        const downloadItem = document.createElement('div');
        downloadItem.className = 'download-item download-item-enhanced';
        downloadItem.dataset.downloadId = downloadId;
        downloadItem.style.setProperty('--progress', '0%');

        downloadItem.innerHTML = `
            <div class="download-header">
                <div class="download-title">${asset.title}</div>
                <div class="download-status">
                    <span class="status-indicator status-downloading"></span>
                    Starting...
                </div>
            </div>
            <div class="download-progress progress-enhanced">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: 0%"></div>
                </div>
            </div>
            <div class="download-meta">
                <span class="format">${asset.format?.toUpperCase()}</span>
                <span class="speed">0 KB/s</span>
                <button class="btn btn-text btn-small cancel-btn" title="Cancel Download">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Add cancel functionality
        downloadItem.querySelector('.cancel-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.cancelDownload(downloadId);
        });

        return downloadItem;
    }

    updateDownloadProgress(downloadItem, progress) {
        downloadItem.style.setProperty('--progress', `${progress}%`);
        
        const progressFill = downloadItem.querySelector('.progress-fill');
        progressFill.style.width = `${progress}%`;
        
        // Update status indicator
        const indicator = downloadItem.querySelector('.status-indicator');
        if (progress === 100) {
            indicator.className = 'status-indicator status-online';
        } else if (progress > 0) {
            indicator.className = 'status-indicator status-downloading';
        }
    }

    cancelDownload(downloadId) {
        // Cancel download logic
        this.showNotification('Download cancelled', 'info');
    }

    showNotification(message, type = 'info', duration = 4000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        // Add icon based on type
        const icon = type === 'success' ? '✅' : 
                    type === 'error' ? '❌' : 
                    type === 'warning' ? '⚠️' : 'ℹ️';
        
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span style="font-size: 1.2rem;">${icon}</span>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease forwards';
        }, 10);
        
        // Auto remove
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, duration);
    }

    addVisualEffects() {
        // Add visual enhancements to existing elements
        document.querySelectorAll('.btn-primary').forEach(btn => {
            btn.classList.add('btn-glow');
        });

        document.querySelectorAll('.asset-card').forEach(card => {
            card.classList.add('glow-on-hover', 'interactive-element');
        });

        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('modal-enhanced');
        });
    }

    // Demo data for testing
    createDemoAssets() {
        return [
            {
                id: 'demo-1',
                title: 'Medieval Castle',
                description: 'A detailed medieval castle with towers and walls',
                thumbnail: 'data:image/svg+xml;base64,' + btoa('<svg width="280" height="180" viewBox="0 0 280 180" xmlns="http://www.w3.org/2000/svg"><rect width="280" height="180" fill="#2a2a2a"/><rect x="50" y="40" width="80" height="100" fill="#00d4ff" opacity="0.3"/><rect x="150" y="30" width="80" height="120" fill="#00d4ff" opacity="0.5"/><polygon points="40,140 120,60 200,140" fill="#ff6b35" opacity="0.4"/><text x="140" y="160" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#ffffff">Medieval Castle</text></svg>'),
                source: 'Demo Source',
                format: 'fbx',
                license: 'cc0',
                category: 'buildings',
                fileSize: '15.2 MB'
            },
            {
                id: 'demo-2',
                title: 'Sports Car',
                description: 'Low-poly sports car perfect for games',
                thumbnail: 'data:image/svg+xml;base64,' + btoa('<svg width="280" height="180" viewBox="0 0 280 180" xmlns="http://www.w3.org/2000/svg"><rect width="280" height="180" fill="#2a2a2a"/><ellipse cx="70" cy="120" rx="30" ry="15" fill="#333"/><ellipse cx="210" cy="120" rx="30" ry="15" fill="#333"/><rect x="40" y="60" width="200" height="60" rx="15" fill="#00d4ff" opacity="0.6"/><polygon points="60,60 80,40 200,40 220,60" fill="#ff6b35" opacity="0.4"/><text x="140" y="160" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#ffffff">Sports Car</text></svg>'),
                source: 'Demo Source',
                format: 'obj',
                license: 'cc-by',
                category: 'vehicles',
                fileSize: '8.7 MB'
            },
            {
                id: 'demo-3',
                title: 'Dragon Character',
                description: 'Fully rigged dragon character with animations',
                thumbnail: 'data:image/svg+xml;base64,' + btoa('<svg width="280" height="180" viewBox="0 0 280 180" xmlns="http://www.w3.org/2000/svg"><rect width="280" height="180" fill="#2a2a2a"/><ellipse cx="140" cy="90" rx="60" ry="40" fill="#ff6b35" opacity="0.4"/><path d="M100 70 Q120 50 140 70 Q160 50 180 70 Q160 90 140 90 Q120 90 100 70" fill="#00d4ff" opacity="0.6"/><circle cx="120" cy="75" r="8" fill="#ff4444"/><circle cx="160" cy="75" r="8" fill="#ff4444"/><path d="M80 90 Q100 110 140 100 Q180 110 200 90" stroke="#00d4ff" stroke-width="3" fill="none"/><text x="140" y="160" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#ffffff">Dragon Character</text></svg>'),
                source: 'Demo Source',
                format: 'blend',
                license: 'cc0',
                category: 'characters',
                fileSize: '42.1 MB'
            }
        ];
    }

    loadDemoData() {
        const demoAssets = this.createDemoAssets();
        // Simulate the UI with demo data for testing
        this.displayDemoResults(demoAssets);
    }

    displayDemoResults(assets) {
        const grid = document.getElementById('resultsGrid');
        grid.innerHTML = '';
        
        assets.forEach((asset, index) => {
            const card = this.createEnhancedAssetCard(asset, index);
            grid.appendChild(card);
        });
        
        document.getElementById('resultsTitle').textContent = `Found ${assets.length} demo assets`;
        grid.style.display = 'grid';
    }

    createEnhancedAssetCard(asset, index) {
        const card = document.createElement('div');
        card.className = 'asset-card asset-card-enhanced glow-on-hover interactive-element tech-border';
        card.dataset.assetIndex = index;
        card.dataset.sourceUrl = asset.sourceUrl || '#';

        const categoryIcon = this.createCategoryIcon(asset.category);
        const sourceBadge = this.createSourceBadge(asset.source);
        const licenseBadge = `<span class="license-badge ${asset.license}">${asset.license.toUpperCase()}</span>`;

        card.innerHTML = `
            <div class="asset-thumbnail asset-thumbnail-3d">
                <img src="${asset.thumbnail}" alt="${asset.title}" loading="lazy" onerror="this.src='data:image/svg+xml;base64,' + btoa('<svg width=\"280\" height=\"180\" viewBox=\"0 0 280 180\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"280\" height=\"180\" fill=\"#2a2a2a\"/><text x=\"140\" y=\"90\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"14\" fill=\"#666666\">No Preview</text></svg>')">
                <div class="thumbnail-overlay"></div>
                <div class="asset-format-badge format-badge-enhanced">${asset.format?.toUpperCase() || 'N/A'}</div>
            </div>
            <div class="asset-info">
                <h3 class="asset-title">
                    ${categoryIcon.outerHTML}${asset.title}
                </h3>
                <p class="asset-description">${asset.description || 'No description available'}</p>
                <div class="asset-meta">
                    <span class="source">${asset.source}</span>
                    <span class="size">${asset.fileSize || 'Unknown size'}</span>
                    ${licenseBadge}
                </div>
                <div class="asset-actions">
                    <button class="btn btn-primary btn-small btn-glow download-btn" data-asset-index="${index}">
                        <i class="fas fa-download"></i> Download
                    </button>
                    <button class="btn btn-secondary btn-small preview-btn" data-asset-index="${index}">
                        <i class="fas fa-eye"></i> Preview
                    </button>
                    <button class="btn btn-text btn-small favorite-btn tooltip" data-asset-index="${index}" data-tooltip="Add to Favorites">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
        `;

        // Add event listeners
        card.querySelector('.download-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.downloadAssetFromContext(asset);
        });

        card.querySelector('.preview-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.previewAssetFromContext(asset);
        });

        card.querySelector('.favorite-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.addToFavorites(asset);
        });

        return card;
    }

    // Testing function to show off GUI features
    demonstrateFeatures() {
        this.showNotification('Welcome to Wolf Clan 3D Asset Finder!', 'success');
        
        setTimeout(() => {
            this.showNotification('Loading demo assets...', 'info');
        }, 1000);
        
        setTimeout(() => {
            this.loadDemoData();
            this.updateDownloadStats({ active: 2, queued: 1, total: 15 });
        }, 2000);
        
        setTimeout(() => {
            this.showNotification('Demo complete! Try searching for real assets.', 'success');
        }, 3000);
    }
}

// Initialize enhanced UI when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const enhancedUI = new EnhancedUIManager();
    
    // Make it globally accessible
    window.enhancedUI = enhancedUI;
    
    // Add visual effects after a short delay
    setTimeout(() => {
        enhancedUI.addVisualEffects();
    }, 500);
    
    // Demo the features (remove this in production)
    setTimeout(() => {
        enhancedUI.demonstrateFeatures();
    }, 1000);
});
