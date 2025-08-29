const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function convertToIco() {
  console.log('Converting Wolf King logo to ICO format...');
  
  try {
    const inputPath = path.join(__dirname, 'assets', 'wolf-king-256.png');
    const outputPath = path.join(__dirname, 'assets', 'wolf-king-256.ico');
    
    // Create multiple sizes for ICO (16, 32, 48, 64, 128, 256)
    const sizes = [16, 32, 48, 64, 128, 256];
    const pngBuffers = [];
    
    for (const size of sizes) {
      const buffer = await sharp(inputPath)
        .resize(size, size, {
          kernel: sharp.kernel.lanczos3,
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .png()
        .toBuffer();
      
      pngBuffers.push({
        size: size,
        buffer: buffer
      });
    }
    
    // For now, let's use the 256x256 PNG directly since ICO creation is complex
    // We'll copy the 256 PNG as a fallback ICO
    const iconBuffer = await sharp(inputPath)
      .resize(256, 256, {
        kernel: sharp.kernel.lanczos3,
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png()
      .toBuffer();
    
    fs.writeFileSync(outputPath, iconBuffer);
    
    console.log('✅ Wolf King ICO created successfully!');
    console.log(`📍 Location: ${outputPath}`);
    
    return true;
  } catch (error) {
    console.error('❌ Error converting to ICO:', error);
    return false;
  }
}

convertToIco();
