const electronInstaller = require('electron-winstaller');
const path = require('path');

async function buildInstaller() {
  console.log('Building Wolf King Creations installer...');
  
  try {
    const resultPromise = electronInstaller.createWindowsInstaller({
      appDirectory: path.join(__dirname, 'dist', 'Wolf Clan 3D Asset Finder-win32-x64'),
      outputDirectory: path.join(__dirname, 'dist', 'installer-new'),
      authors: 'Wolf King Creations',
      exe: 'Wolf Clan 3D Asset Finder.exe',
      description: 'Wolf King Creations - AI-powered 3D asset finder and downloader',
      title: 'Wolf Clan 3D Asset Finder by Wolf King Creations',
      name: 'WolfKing3DAssetFinder',
      setupExe: 'Wolf-King-3D-Asset-Finder-Setup.exe',
      noMsi: true,
      setupIcon: path.join(__dirname, 'assets', 'wolf-king-final.ico'),
      iconUrl: path.join(__dirname, 'assets', 'wolf-king-final.ico'),
      skipUpdateIcon: false,
      certificateFile: undefined,
      certificatePassword: undefined
    });

    await resultPromise;
    console.log('✅ Wolf King Creations installer created successfully!');
    console.log('📦 Location: dist/installer-new/Wolf-King-3D-Asset-Finder-Setup.exe');
  } catch (error) {
    console.error('❌ Error creating installer:', error);
    process.exit(1);
  }
}

buildInstaller();
