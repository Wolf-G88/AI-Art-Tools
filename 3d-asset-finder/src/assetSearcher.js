const axios = require('axios');
const cheerio = require('cheerio');
const OpenAI = require('openai');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');
const fs = require('fs');

class AssetSearcher {
    constructor() {
        this.sources = [
            new PolyHavenSource(),
            new SketchfabSource(),
            new Free3DSource(),
            new TurboSquidFreeSource(),
            new OpenGameArtSource(),
            new BlendSwapSource()
        ];
        this.aiClient = null;
        this.aiProvider = null;
        this.initializeAI();
    }

    async initializeAI() {
        try {
            const settingsPath = path.join(__dirname, '..', 'config', 'settings.json');
            if (fs.existsSync(settingsPath)) {
                const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
                this.aiProvider = settings.aiProvider;
                
                if (settings.aiProvider === 'openai' && settings.apiKey) {
                    this.aiClient = new OpenAI({
                        apiKey: settings.apiKey
                    });
                } else if (settings.aiProvider === 'anthropic' && settings.apiKey) {
                    this.aiClient = new Anthropic({
                        apiKey: settings.apiKey
                    });
                }
                // Local AI models would be added here
            }
        } catch (error) {
            console.error('Error initializing AI:', error);
        }
    }

    async search(query, filters = {}) {
        console.log(`Searching for: "${query}" with filters:`, filters);
        
        try {
            // Use AI to enhance and categorize the search query
            const enhancedQuery = await this.enhanceSearchQuery(query, filters);
            
            // Search across all sources in parallel
            const searchPromises = this.sources.map(source => 
                this.searchSource(source, enhancedQuery, filters)
            );
            
            const allResults = await Promise.allSettled(searchPromises);
            
            // Combine and deduplicate results
            let combinedResults = [];
            allResults.forEach((result, index) => {
                if (result.status === 'fulfilled' && result.value) {
                    combinedResults = combinedResults.concat(result.value);
                    console.log(`Source ${this.sources[index].name}: ${result.value.length} results`);
                } else {
                    console.warn(`Source ${this.sources[index].name} failed:`, result.reason);
                }
            });

            // Remove duplicates and rank results
            const uniqueResults = this.deduplicateResults(combinedResults);
            const rankedResults = await this.rankResults(uniqueResults, query, filters);
            
            console.log(`Total unique results: ${rankedResults.length}`);
            return rankedResults;
            
        } catch (error) {
            console.error('Search error:', error);
            throw error;
        }
    }

    async enhanceSearchQuery(query, filters) {
        if (!this.aiClient) {
            return {
                originalQuery: query,
                keywords: [query],
                category: filters.category,
                alternativeTerms: []
            };
        }

        try {
            const prompt = `
Analyze this 3D asset search query and provide enhanced search terms:
Query: "${query}"
Category filter: ${filters.category || 'none'}

Provide a JSON response with:
- keywords: array of relevant search terms
- category: best matching category if none specified
- alternativeTerms: synonyms and related terms
- tags: relevant tags for filtering

Categories: characters, vehicles, buildings, furniture, nature, weapons, animals, electronics, food, textures

JSON response:`;

            let aiResponse;
            
            if (this.aiProvider === 'openai') {
                const completion = await this.aiClient.chat.completions.create({
                    model: "gpt-3.5-turbo",
                    messages: [{ role: "user", content: prompt }],
                    max_tokens: 300,
                    temperature: 0.3
                });
                aiResponse = JSON.parse(completion.choices[0].message.content);
            } else if (this.aiProvider === 'anthropic') {
                const completion = await this.aiClient.messages.create({
                    model: "claude-3-haiku-20240307",
                    max_tokens: 300,
                    temperature: 0.3,
                    messages: [{ role: "user", content: prompt }]
                });
                aiResponse = JSON.parse(completion.content[0].text);
            }
            
            return {
                originalQuery: query,
                ...aiResponse
            };
        } catch (error) {
            console.warn('AI enhancement failed, using original query:', error);
            return {
                originalQuery: query,
                keywords: [query],
                category: filters.category,
                alternativeTerms: []
            };
        }
    }

    async searchSource(source, enhancedQuery, filters) {
        try {
            return await source.search(enhancedQuery, filters);
        } catch (error) {
            console.warn(`Source ${source.name} search failed:`, error);
            return [];
        }
    }

    deduplicateResults(results) {
        const seen = new Set();
        return results.filter(asset => {
            const key = `${asset.title.toLowerCase()}-${asset.source}`;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }

    async rankResults(results, originalQuery, filters) {
        // Simple relevance scoring
        return results.map(asset => {
            let score = 0;
            
            const title = asset.title.toLowerCase();
            const description = (asset.description || '').toLowerCase();
            const query = originalQuery.toLowerCase();
            
            // Title match (highest priority)
            if (title.includes(query)) score += 100;
            if (title.startsWith(query)) score += 50;
            
            // Description match
            if (description.includes(query)) score += 30;
            
            // Format preference
            if (filters.formats && filters.formats.includes(asset.format)) {
                score += 20;
            }
            
            // License preference (CC0 gets bonus)
            if (asset.license === 'cc0') score += 15;
            
            // File size preference (not too large)
            if (asset.fileSizeBytes && asset.fileSizeBytes < 50 * 1024 * 1024) { // < 50MB
                score += 10;
            }
            
            return { ...asset, relevanceScore: score };
        }).sort((a, b) => b.relevanceScore - a.relevanceScore);
    }
}

// Base class for asset sources
class AssetSource {
    constructor(name, baseUrl) {
        this.name = name;
        this.baseUrl = baseUrl;
    }

    async search(enhancedQuery, filters) {
        throw new Error('search method must be implemented');
    }

    async makeRequest(url, options = {}) {
        try {
            const response = await axios.get(url, {
                timeout: 10000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    ...options.headers
                },
                ...options
            });
            return response.data;
        } catch (error) {
            console.error(`Request failed for ${url}:`, error.message);
            throw error;
        }
    }

    parseFileSize(sizeStr) {
        if (!sizeStr) return null;
        const match = sizeStr.match(/(\d+\.?\d*)\s*(B|KB|MB|GB)/i);
        if (!match) return null;
        
        const [, size, unit] = match;
        const sizeNum = parseFloat(size);
        const multipliers = { B: 1, KB: 1024, MB: 1024*1024, GB: 1024*1024*1024 };
        
        return Math.round(sizeNum * (multipliers[unit.toUpperCase()] || 1));
    }

    formatFileSize(bytes) {
        if (!bytes) return 'Unknown size';
        const units = ['B', 'KB', 'MB', 'GB'];
        let size = bytes;
        let unitIndex = 0;
        
        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }
        
        return `${size.toFixed(1)} ${units[unitIndex]}`;
    }
}

// Poly Haven (free HDRIs, textures, and models)
class PolyHavenSource extends AssetSource {
    constructor() {
        super('Poly Haven', 'https://polyhaven.com');
    }

    async search(enhancedQuery, filters) {
        try {
            const searchUrl = `${this.baseUrl}/api/v1/assets?search=${encodeURIComponent(enhancedQuery.originalQuery)}`;
            const data = await this.makeRequest(searchUrl);
            
            const results = [];
            
            for (const [assetId, assetData] of Object.entries(data)) {
                if (assetData.type === 'models' || assetData.type === 'textures') {
                    results.push({
                        id: `polyhaven-${assetId}`,
                        title: assetData.name || assetId,
                        description: `${assetData.type} from Poly Haven`,
                        thumbnail: `${this.baseUrl}/api/v1/files/${assetId}/thumb.jpg`,
                        downloadUrl: `${this.baseUrl}/api/v1/files/${assetId}`,
                        source: 'Poly Haven',
                        sourceUrl: `${this.baseUrl}/a/${assetId}`,
                        format: 'blend', // Poly Haven primarily uses Blender format
                        license: 'cc0',
                        category: this.mapCategory(assetData.categories || []),
                        fileSize: 'Multiple formats',
                        fileSizeBytes: null
                    });
                }
            }
            
            return results;
        } catch (error) {
            console.warn('Poly Haven search failed:', error);
            return [];
        }
    }

    mapCategory(categories) {
        const mapping = {
            'architecture': 'buildings',
            'nature': 'nature',
            'vehicles': 'vehicles',
            'objects': 'furniture'
        };
        
        for (const cat of categories) {
            if (mapping[cat]) return mapping[cat];
        }
        return 'nature';
    }
}

// Sketchfab (free models with Creative Commons licenses)
class SketchfabSource extends AssetSource {
    constructor() {
        super('Sketchfab', 'https://sketchfab.com');
    }

    async search(enhancedQuery, filters) {
        try {
            // Use Sketchfab's search API with Creative Commons filter
            const searchParams = new URLSearchParams({
                q: enhancedQuery.originalQuery,
                type: 'models',
                downloadable: '1',
                license: 'cc-by,cc-by-sa,cc0',
                count: '24'
            });

            const searchUrl = `${this.baseUrl}/v3/search?${searchParams}`;
            const data = await this.makeRequest(searchUrl);
            
            const results = [];
            
            for (const model of data.results || []) {
                results.push({
                    id: `sketchfab-${model.uid}`,
                    title: model.name,
                    description: model.description || '',
                    thumbnail: model.thumbnails?.images?.[0]?.url || null,
                    downloadUrl: `${this.baseUrl}/v3/models/${model.uid}/download`,
                    source: 'Sketchfab',
                    sourceUrl: model.viewerUrl,
                    format: 'obj', // Sketchfab typically provides OBJ
                    license: this.mapLicense(model.license?.label),
                    category: this.mapCategory(model.categories?.[0]?.name),
                    fileSize: 'Various formats',
                    fileSizeBytes: null,
                    author: model.user?.displayName
                });
            }
            
            return results;
        } catch (error) {
            console.warn('Sketchfab search failed:', error);
            return [];
        }
    }

    mapLicense(license) {
        if (!license) return 'unknown';
        if (license.includes('CC0')) return 'cc0';
        if (license.includes('CC BY-SA')) return 'cc-by-sa';
        if (license.includes('CC BY')) return 'cc-by';
        return 'unknown';
    }

    mapCategory(category) {
        if (!category) return 'furniture';
        
        const mapping = {
            'Animals & Pets': 'animals',
            'Architecture': 'buildings',
            'Art & Abstract': 'furniture',
            'Cars & Vehicles': 'vehicles',
            'Characters & Creatures': 'characters',
            'Cultural Heritage & History': 'furniture',
            'Electronics & Gadgets': 'electronics',
            'Fashion & Style': 'furniture',
            'Food & Drink': 'food',
            'Furniture & Home': 'furniture',
            'Music': 'electronics',
            'Nature & Plants': 'nature',
            'People': 'characters',
            'Places & Travel': 'buildings',
            'Science & Technology': 'electronics',
            'Sports & Fitness': 'furniture',
            'Weapons & Military': 'weapons'
        };
        
        return mapping[category] || 'furniture';
    }
}

// Free3D.com
class Free3DSource extends AssetSource {
    constructor() {
        super('Free3D', 'https://free3d.com');
    }

    async search(enhancedQuery, filters) {
        try {
            const searchUrl = `${this.baseUrl}/3d-models/${encodeURIComponent(enhancedQuery.originalQuery)}`;
            const html = await this.makeRequest(searchUrl);
            const $ = cheerio.load(html);
            
            const results = [];
            
            $('.model-item').each((index, element) => {
                const $el = $(element);
                const title = $el.find('.model-title').text().trim();
                const thumbnail = $el.find('img').attr('src');
                const link = $el.find('a').attr('href');
                
                if (title && link) {
                    results.push({
                        id: `free3d-${Date.now()}-${index}`,
                        title,
                        description: $el.find('.model-description').text().trim(),
                        thumbnail: thumbnail ? `${this.baseUrl}${thumbnail}` : null,
                        downloadUrl: `${this.baseUrl}${link}`,
                        source: 'Free3D',
                        sourceUrl: `${this.baseUrl}${link}`,
                        format: this.extractFormat($el.text()),
                        license: 'free',
                        category: this.guessCategory(title),
                        fileSize: this.extractFileSize($el.text()),
                        fileSizeBytes: null
                    });
                }
            });
            
            return results;
        } catch (error) {
            console.warn('Free3D search failed:', error);
            return [];
        }
    }

    extractFormat(text) {
        const formats = ['fbx', 'obj', 'blend', 'dae', '3ds', 'stl', 'ply'];
        const lowercaseText = text.toLowerCase();
        
        for (const format of formats) {
            if (lowercaseText.includes(format)) {
                return format;
            }
        }
        return 'obj'; // default
    }

    extractFileSize(text) {
        const sizeMatch = text.match(/(\d+\.?\d*)\s*(B|KB|MB|GB)/i);
        return sizeMatch ? `${sizeMatch[1]} ${sizeMatch[2]}` : 'Unknown size';
    }

    guessCategory(title) {
        const titleLower = title.toLowerCase();
        
        if (titleLower.includes('car') || titleLower.includes('vehicle') || titleLower.includes('truck')) return 'vehicles';
        if (titleLower.includes('character') || titleLower.includes('person') || titleLower.includes('human')) return 'characters';
        if (titleLower.includes('building') || titleLower.includes('house') || titleLower.includes('architecture')) return 'buildings';
        if (titleLower.includes('tree') || titleLower.includes('plant') || titleLower.includes('flower')) return 'nature';
        if (titleLower.includes('weapon') || titleLower.includes('gun') || titleLower.includes('sword')) return 'weapons';
        if (titleLower.includes('animal') || titleLower.includes('dog') || titleLower.includes('cat')) return 'animals';
        if (titleLower.includes('phone') || titleLower.includes('computer') || titleLower.includes('electronic')) return 'electronics';
        if (titleLower.includes('chair') || titleLower.includes('table') || titleLower.includes('furniture')) return 'furniture';
        if (titleLower.includes('food') || titleLower.includes('fruit') || titleLower.includes('drink')) return 'food';
        
        return 'furniture'; // default
    }
}

// TurboSquid Free Section
class TurboSquidFreeSource extends AssetSource {
    constructor() {
        super('TurboSquid Free', 'https://www.turbosquid.com');
    }

    async search(enhancedQuery, filters) {
        try {
            const searchParams = new URLSearchParams({
                keyword: enhancedQuery.originalQuery,
                price: 'free',
                page_size: 20
            });

            const searchUrl = `${this.baseUrl}/Search/3D-Models?${searchParams}`;
            const html = await this.makeRequest(searchUrl);
            const $ = cheerio.load(html);
            
            const results = [];
            
            $('.product-item').each((index, element) => {
                const $el = $(element);
                const title = $el.find('.product-title').text().trim();
                const thumbnail = $el.find('.product-image img').attr('src');
                const link = $el.find('a').attr('href');
                const price = $el.find('.price').text().trim();
                
                // Only include free items
                if (title && link && (price.includes('Free') || price.includes('$0'))) {
                    results.push({
                        id: `turbosquid-${Date.now()}-${index}`,
                        title,
                        description: $el.find('.product-description').text().trim(),
                        thumbnail,
                        downloadUrl: `${this.baseUrl}${link}`,
                        source: 'TurboSquid Free',
                        sourceUrl: `${this.baseUrl}${link}`,
                        format: this.extractFormat($el.text()),
                        license: 'free',
                        category: this.guessCategory(title),
                        fileSize: this.extractFileSize($el.text()),
                        fileSizeBytes: null
                    });
                }
            });
            
            return results;
        } catch (error) {
            console.warn('TurboSquid search failed:', error);
            return [];
        }
    }

    extractFormat(text) {
        const formats = ['fbx', 'obj', 'blend', 'max', 'c4d', 'ma', 'mb'];
        const lowercaseText = text.toLowerCase();
        
        for (const format of formats) {
            if (lowercaseText.includes(format)) {
                return format;
            }
        }
        return 'fbx'; // TurboSquid default
    }

    extractFileSize(text) {
        const sizeMatch = text.match(/(\d+\.?\d*)\s*(B|KB|MB|GB)/i);
        return sizeMatch ? `${sizeMatch[1]} ${sizeMatch[2]}` : 'Unknown size';
    }

    guessCategory(title) {
        // Same logic as Free3D
        const titleLower = title.toLowerCase();
        
        if (titleLower.includes('car') || titleLower.includes('vehicle')) return 'vehicles';
        if (titleLower.includes('character') || titleLower.includes('person')) return 'characters';
        if (titleLower.includes('building') || titleLower.includes('house')) return 'buildings';
        if (titleLower.includes('tree') || titleLower.includes('plant')) return 'nature';
        if (titleLower.includes('weapon') || titleLower.includes('gun')) return 'weapons';
        if (titleLower.includes('animal')) return 'animals';
        if (titleLower.includes('electronic') || titleLower.includes('device')) return 'electronics';
        if (titleLower.includes('furniture') || titleLower.includes('chair')) return 'furniture';
        if (titleLower.includes('food')) return 'food';
        
        return 'furniture';
    }
}

// OpenGameArt.org
class OpenGameArtSource extends AssetSource {
    constructor() {
        super('OpenGameArt', 'https://opengameart.org');
    }

    async search(enhancedQuery, filters) {
        try {
            const searchParams = new URLSearchParams({
                keys: enhancedQuery.originalQuery,
                field_art_type_tid: 'All', // 3D Art
                sort_by: 'count',
                sort_order: 'DESC'
            });

            const searchUrl = `${this.baseUrl}/art-search?${searchParams}`;
            const html = await this.makeRequest(searchUrl);
            const $ = cheerio.load(html);
            
            const results = [];
            
            $('.art-preview').each((index, element) => {
                const $el = $(element);
                const title = $el.find('.art-preview-title a').text().trim();
                const link = $el.find('.art-preview-title a').attr('href');
                const thumbnail = $el.find('.art-preview-image img').attr('src');
                
                if (title && link && title.toLowerCase().includes('3d')) {
                    results.push({
                        id: `opengameart-${Date.now()}-${index}`,
                        title,
                        description: $el.find('.art-preview-body').text().trim(),
                        thumbnail: thumbnail ? `${this.baseUrl}${thumbnail}` : null,
                        downloadUrl: `${this.baseUrl}${link}`,
                        source: 'OpenGameArt',
                        sourceUrl: `${this.baseUrl}${link}`,
                        format: 'obj',
                        license: 'cc-by',
                        category: 'characters', // OpenGameArt is mostly game assets
                        fileSize: 'Unknown size',
                        fileSizeBytes: null
                    });
                }
            });
            
            return results;
        } catch (error) {
            console.warn('OpenGameArt search failed:', error);
            return [];
        }
    }
}

// BlendSwap (Blender community models)
class BlendSwapSource extends AssetSource {
    constructor() {
        super('BlendSwap', 'https://www.blendswap.com');
    }

    async search(enhancedQuery, filters) {
        try {
            const searchUrl = `${this.baseUrl}/search?q=${encodeURIComponent(enhancedQuery.originalQuery)}&license=cc-zero,cc-by`;
            const html = await this.makeRequest(searchUrl);
            const $ = cheerio.load(html);
            
            const results = [];
            
            $('.blend-item').each((index, element) => {
                const $el = $(element);
                const title = $el.find('.blend-title').text().trim();
                const link = $el.find('a').attr('href');
                const thumbnail = $el.find('img').attr('src');
                
                if (title && link) {
                    results.push({
                        id: `blendswap-${Date.now()}-${index}`,
                        title,
                        description: $el.find('.blend-description').text().trim(),
                        thumbnail: thumbnail ? `${this.baseUrl}${thumbnail}` : null,
                        downloadUrl: `${this.baseUrl}${link}`,
                        source: 'BlendSwap',
                        sourceUrl: `${this.baseUrl}${link}`,
                        format: 'blend',
                        license: this.extractLicense($el.text()),
                        category: this.guessCategory(title),
                        fileSize: this.extractFileSize($el.text()),
                        fileSizeBytes: this.parseFileSize(this.extractFileSize($el.text()))
                    });
                }
            });
            
            return results;
        } catch (error) {
            console.warn('BlendSwap search failed:', error);
            return [];
        }
    }

    extractLicense(text) {
        if (text.includes('CC0') || text.includes('CC-0')) return 'cc0';
        if (text.includes('CC BY-SA')) return 'cc-by-sa';
        if (text.includes('CC BY')) return 'cc-by';
        return 'unknown';
    }

    extractFileSize(text) {
        const sizeMatch = text.match(/(\d+\.?\d*)\s*(B|KB|MB|GB)/i);
        return sizeMatch ? `${sizeMatch[1]} ${sizeMatch[2]}` : 'Unknown size';
    }

    guessCategory(title) {
        const titleLower = title.toLowerCase();
        
        if (titleLower.includes('car') || titleLower.includes('vehicle')) return 'vehicles';
        if (titleLower.includes('character') || titleLower.includes('person')) return 'characters';
        if (titleLower.includes('building') || titleLower.includes('house')) return 'buildings';
        if (titleLower.includes('tree') || titleLower.includes('plant')) return 'nature';
        if (titleLower.includes('weapon')) return 'weapons';
        if (titleLower.includes('animal')) return 'animals';
        if (titleLower.includes('electronic')) return 'electronics';
        if (titleLower.includes('furniture')) return 'furniture';
        if (titleLower.includes('food')) return 'food';
        
        return 'furniture';
    }
}

module.exports = AssetSearcher;
