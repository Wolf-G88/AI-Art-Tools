# 3D Asset AI Finder - Wolf Clan

An intelligent 3D asset discovery and download manager that uses AI to find free 3D models from multiple sources with one-click downloads, format conversion, and automated organization.

![Wolf Clan](assets/wolf-logo.svg)

## 🚀 Features

### 🤖 AI-Powered Search
- Natural language search queries (e.g., "medieval sword", "futuristic car", "dragon character")
- Intelligent categorization and filtering
- Smart query enhancement using OpenAI GPT or local AI models
- Relevance scoring and ranking

### 📥 Multi-Source Integration
- **Poly Haven** - High-quality CC0 models and textures
- **Sketchfab** - Creative Commons licensed models
- **Free3D** - Free community models
- **TurboSquid Free** - Professional free models
- **BlendSwap** - Blender community models
- **OpenGameArt** - Game development assets

### ⚡ One-Click Downloads
- Instant downloads with progress tracking
- Queue management with concurrent download limits
- Automatic file organization by category and source
- Resume and retry failed downloads

### 🔄 Format Conversion
- Support for multiple 3D formats: FBX, OBJ, Blend, DAE, 3DS, STL, PLY, glTF, GLB
- Automated conversion using Blender CLI
- Game engine optimization (Unity, Unreal, Godot)
- 3D printing optimization (STL generation)

### 🎨 Modern UI
- Dark high-tech theme with Wolf Clan aesthetics
- Grid and list view modes
- Real-time download progress
- Asset preview with metadata
- Responsive design for multiple screen sizes

### ⚙️ Advanced Settings
- Customizable download locations
- File format preferences
- AI provider configuration
- Auto-organization options
- Download history and favorites

## 🛠️ Installation

### Prerequisites
- **Node.js** 16.0 or higher
- **Blender** (for format conversion) - Download from [blender.org](https://www.blender.org)
- **Git** (for development)

### Quick Setup

1. **Install dependencies:**
```bash
cd "C:\Users\Wolf King\AI-Art-Tools\3d-asset-finder"
npm install
```

2. **Configure AI provider (Optional but recommended):**
   - Open the application
   - Go to Settings
   - Choose your AI provider (OpenAI recommended)
   - Enter your API key

3. **Run the application:**
```bash
npm start
```

For development with hot reload:
```bash
npm run dev
```

### Building Distribution

```bash
# Build for Windows
npm run build

# Pack without installer
npm run pack

# Create distributable
npm run dist
```

## 🎯 Usage Guide

### Basic Search
1. **Enter search query:** Type what you're looking for in natural language
   - Examples: "medieval castle", "sports car", "cute cat character"

2. **Apply filters (optional):**
   - **Format:** Choose preferred file formats
   - **Category:** Narrow down by object type
   - **License:** Filter by usage rights

3. **Browse results:** Click on assets to preview or download

### Download Management
- **One-click download:** Click the download button on any asset
- **Progress tracking:** Monitor downloads in the sidebar
- **Auto-organization:** Files are automatically sorted by category and source
- **Format conversion:** Convert downloaded files to your preferred format

### Settings Configuration

#### Download Settings
- **Download Location:** Choose where files are saved
- **Max Concurrent Downloads:** Control bandwidth usage (1-10)
- **Auto-create Folders:** Organize by category and source

#### Format Preferences
- Select your preferred 3D formats
- Affects search results ranking
- Used for automatic conversion

#### AI Configuration
- **OpenAI:** Best results, requires API key
- **Local AI:** Privacy-focused, lower accuracy
- **Claude:** Alternative AI provider

## 🔧 Advanced Features

### Format Conversion
The application includes powerful format conversion capabilities:

```javascript
// Convert a file to FBX format
const converter = new FileConverter();
await converter.convert('model.blend', 'fbx');

// Optimize for game engines
await converter.optimizeForGameEngine('model.obj', 'unity');

// Optimize for 3D printing
await converter.optimizeFor3DPrinting('character.blend');
```

### Custom Asset Sources
You can add custom asset sources by extending the `AssetSource` class:

```javascript
class MyCustomSource extends AssetSource {
    constructor() {
        super('My Source', 'https://example.com');
    }
    
    async search(enhancedQuery, filters) {
        // Implement your search logic
        return results;
    }
}
```

### Database Integration
All downloads and searches are tracked in a local SQLite database:

- Download history with metadata
- Search history for improved suggestions
- Favorites system
- Usage statistics and analytics

## 🗂️ File Organization

Downloads are automatically organized as follows:
```
Downloads/3D-Assets/
├── characters/
│   ├── Poly_Haven/
│   ├── Sketchfab/
│   └── BlendSwap/
├── vehicles/
├── buildings/
├── furniture/
└── nature/
```

## 🔒 Supported Licenses

The application respects licensing and only searches for legally downloadable content:

- **CC0** (Public Domain) - No restrictions
- **CC BY** (Attribution) - Credit required
- **CC BY-SA** (Share Alike) - Attribution + share modifications
- **Free Personal Use** - Non-commercial use only

## 🐛 Troubleshooting

### Common Issues

**Search returns no results:**
- Check your internet connection
- Verify AI provider settings
- Try simpler search terms

**Downloads fail:**
- Check download folder permissions
- Verify internet connection
- Some sources may require manual download

**Format conversion fails:**
- Ensure Blender is installed and accessible
- Check file format compatibility
- Verify sufficient disk space

**AI features not working:**
- Check API key in settings
- Verify AI provider selection
- Check network connectivity

### Debug Mode
Run in development mode to see detailed logs:
```bash
npm run dev
```

## 🤝 Contributing

This project is part of the Wolf Clan ecosystem. To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Adding New Asset Sources
1. Create a new class extending `AssetSource`
2. Implement the `search` method
3. Add to the sources array in `AssetSearcher`
4. Test with various queries

### Improving AI Integration
- Enhance query processing
- Add new AI providers
- Improve categorization accuracy
- Add semantic search capabilities

## 📄 License

MIT License - See LICENSE file for details

## 🆘 Support

For support and questions:
- Check the troubleshooting section above
- Review the console logs in development mode
- Ensure all prerequisites are properly installed

---

**Wolf Clan** - Empowering creators with intelligent tools

Perfect for game development, 3D printing, architectural visualization, and digital art creation workflows.
